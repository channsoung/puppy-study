import { migrations as appMigrations } from './migrations';
import type { Database } from './types';

/** Runs migrations inside a transaction the caller has already started. */
export async function applyMigrations(db: Database, migrations: readonly string[], from: number, to: number) {
  for (let version = from + 1; version <= to; version += 1) {
    const sql = migrations[version - 1];
    if (sql === undefined) throw new Error(`Migration ${version} does not exist.`);
    await db.execAsync(sql);
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}

/** Applies every migration the device has not run yet. Each one succeeds fully or not at all. */
export async function migrate(db: Database, migrations: readonly string[] = appMigrations): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const current = row?.user_version ?? 0;

  if (current > migrations.length) {
    throw new Error(`Saved data is version ${current}, but this app only knows version ${migrations.length}.`);
  }

  for (let version = current; version < migrations.length; version += 1) {
    await db.withTransactionAsync(() => applyMigrations(db, migrations, version, version + 1));
  }
  return migrations.length;
}
