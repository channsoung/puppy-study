import { applyMigrations } from '@/database/migrate';
import { migrations } from '@/database/migrations';
import { settleSessions } from '@/database/repositories/rewards';
import type { Database, SqlValue } from '@/database/types';

/** Every table, with the ones others refer to first. A test checks that none is missing. */
export const TABLES = [
  'app_profile',
  'app_settings',
  'study_subjects',
  'study_sessions',
  'puppy_progress',
  'reward_transactions',
  'user_achievements',
  'inventory',
  'room_layout',
  'tasks',
  'card_sets',
  'cards',
] as const;

const APP = 'puppy-study';
const FORMAT = 1;
/** The first version that could make a backup. */
const OLDEST_SCHEMA = 5;

type Row = Record<string, SqlValue>;

export interface Backup {
  app: typeof APP;
  format: number;
  schemaVersion: number;
  createdAt: string;
  tables: Record<string, Row[]>;
}

export interface BackupSummary {
  createdAt: string;
  puppyName: string;
  minutes: number;
  coins: number;
}

export type ReadResult = { ok: true; backup: Backup } | { ok: false; reason: 'invalid' | 'newer' };

export async function createBackup(db: Database, now: number): Promise<Backup> {
  const tables: Backup['tables'] = {};
  await db.withTransactionAsync(async () => {
    for (const table of TABLES) {
      const rows = await db.getAllAsync<Row>(`SELECT * FROM ${table}`, []);
      // Copies each row, because the database's own row objects are not plain.
      tables[table] = rows.map((row) => ({ ...row }));
    }
  });
  // An unfinished session would keep counting inside the file.
  tables.study_sessions = (tables.study_sessions ?? []).filter(({ ended_at }) => ended_at !== null);
  // This belongs to the iPad, not to the child's progress.
  tables.app_profile = (tables.app_profile ?? []).map((row) => ({ ...row, install_id: null }));
  return { app: APP, format: FORMAT, schemaVersion: migrations.length, createdAt: new Date(now).toISOString(), tables };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isSqlValue = (value: unknown) => value === null || typeof value === 'string' || Number.isFinite(value);
const isRow = (row: unknown) => isObject(row) && Object.values(row).every(isSqlValue);

/** Checks a chosen file before anything is changed. */
export function readBackup(text: string): ReadResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (!isObject(data) || data.app !== APP) return { ok: false, reason: 'invalid' };
  const { format, schemaVersion, createdAt, tables } = data;
  if (!Number.isInteger(format) || !Number.isInteger(schemaVersion)) return { ok: false, reason: 'invalid' };
  if (Number(format) > FORMAT || Number(schemaVersion) > migrations.length) return { ok: false, reason: 'newer' };

  const valid =
    Number(schemaVersion) >= OLDEST_SCHEMA &&
    typeof createdAt === 'string' &&
    !Number.isNaN(Date.parse(createdAt)) &&
    isObject(tables) &&
    Object.keys(tables).every((name) => (TABLES as readonly string[]).includes(name)) &&
    Object.values(tables).every((rows) => Array.isArray(rows) && rows.every(isRow)) &&
    ['app_profile', 'app_settings', 'puppy_progress'].every(
      (name) => (tables[name] as Row[] | undefined)?.length === 1,
    );
  return valid ? { ok: true, backup: data as unknown as Backup } : { ok: false, reason: 'invalid' };
}

const sum = (rows: Row[] | undefined, column: string) =>
  (rows ?? []).reduce((total, row) => total + Number(row[column] ?? 0), 0);

export function summarize({ createdAt, tables }: Backup): BackupSummary {
  return {
    createdAt,
    puppyName: String(tables.app_profile?.[0]?.puppy_name ?? ''),
    minutes: sum(tables.study_sessions, 'credited_minutes'),
    coins: sum(tables.reward_transactions, 'amount'),
  };
}

/**
 * Replaces everything with the backup, or changes nothing if any part fails. The tables are rebuilt
 * as they were when the backup was made, filled, then updated to this version. So an old backup
 * goes through the same steps as an old install.
 */
export async function restoreBackup(db: Database, backup: Backup, now: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    const install = await db.getFirstAsync<{ id: string }>('SELECT install_id AS id FROM app_profile WHERE id = 1', []);
    for (const table of [...TABLES].reverse()) await db.execAsync(`DROP TABLE IF EXISTS ${table}`);
    await applyMigrations(db, migrations, 0, backup.schemaVersion);

    // Migrations add starting rows, which the backup replaces.
    for (const table of [...TABLES].reverse()) {
      if (backup.tables[table]) await db.runAsync(`DELETE FROM ${table}`, []);
    }
    for (const table of TABLES) {
      const rows = backup.tables[table];
      if (!rows) continue;
      const info = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`, []);
      const known = new Set(info.map(({ name }) => name));
      for (const row of rows) {
        const columns = Object.keys(row);
        // Column names become part of the SQL, so only real ones are allowed.
        if (columns.length === 0 || columns.some((column) => !known.has(column))) {
          throw new Error(`The backup has an unknown column in ${table}.`);
        }
        await db.runAsync(
          `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
          columns.map((column) => row[column] ?? null),
        );
      }
    }

    await applyMigrations(db, migrations, backup.schemaVersion, migrations.length);
    await db.runAsync('UPDATE app_profile SET install_id = ? WHERE id = 1', [install?.id ?? null]);
    await settleSessions(db, now);
  });
}
