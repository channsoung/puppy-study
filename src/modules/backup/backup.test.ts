import { migrate } from '@/database/migrate';
import { migrations } from '@/database/migrations';
import { getInstallId, getProfile, savePuppyName } from '@/database/repositories/profile';
import { getCoinBalance, getStudyRules, getTotalXp, settleSessions } from '@/database/repositories/rewards';
import { buyItem, getLayout, getOwnedItems, saveLayout } from '@/database/repositories/room';
import { addCard, addSet, getCardSets, setKnown } from '@/database/repositories/cards';
import { saveSettings, saveStudyRules, getSettings } from '@/database/repositories/settings';
import { ANY_TIME } from '@/modules/activities/when';
import { addTask, getTasks, setTaskDone } from '@/database/repositories/tasks';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';

import { createBackup, readBackup, restoreBackup, summarize, TABLES, type Backup } from './backup';

const NOW = Date.parse('2027-02-01T10:00:00.000Z');

async function newInstall() {
  const db = createTestDatabase();
  await migrate(db);
  return db;
}

async function addSession(db: Database, date: string, minutes: number) {
  await db.runAsync(
    `INSERT INTO study_sessions
       (subject_id, status, target_seconds, accumulated_seconds, started_at, ended_at, local_date, credited_minutes, acknowledged_at)
     VALUES ('math', 'completed', ?, ?, 'x', 'x', ?, ?, 'x')`,
    [minutes * 60, minutes * 60, date, minutes],
  );
  await settleSessions(db, NOW);
}

/** A child's iPad after some use. */
async function usedInstall() {
  const db = await newInstall();
  await savePuppyName(db, 'Biscuit');
  await saveSettings(db, { soundEnabled: true, reducedMotion: true, notificationsEnabled: false, studySound: 'rain' });
  await saveStudyRules(db, { dailyLimitMinutes: 90, dailyGoalMinutes: 45, dailyCoinLimit: 30, coinsPerTenMinutes: 3 });
  await addSession(db, '2027-01-30', 30);
  await addSession(db, '2027-01-31', 25);
  await buyItem(db, { id: 'plant', price: 8 }, NOW, '2027-01-31');
  await saveLayout(db, 'garden', [{ itemId: 'plant', x: 0.25, y: 0.5, flipped: true }]);
  await addTask(db, { title: "Learn 'tricky' words", subjectId: 'reading', ...ANY_TIME }, NOW);
  await setTaskDone(db, 1, true, NOW);
  const set = await addSet(db, { title: 'Spelling', subjectId: 'reading' }, NOW);
  await addCard(db, set, { front: 'freind?', back: 'friend' }, NOW);
  await setKnown(db, 1, true);
  return db;
}

/** What goes through the file. */
const viaFile = (backup: Backup) => {
  const result = readBackup(JSON.stringify(backup));
  if (!result.ok) throw new Error(result.reason);
  return result.backup;
};

const dump = async (db: Database) => (await createBackup(db, NOW)).tables;

test('the backup covers every table', async () => {
  const db = await newInstall();
  const rows = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    [],
  );
  expect(rows.map(({ name }) => name).sort()).toEqual([...TABLES].sort());
});

test('a new install gets everything back', async () => {
  const old = await usedInstall();
  const backup = viaFile(await createBackup(old, NOW));
  const db = await newInstall();
  const installId = await getInstallId(db);
  await restoreBackup(db, backup, NOW);

  expect(await dump(db)).toEqual(await dump(old));
  expect((await getProfile(db)).puppyName).toBe('Biscuit');
  expect(await getSettings(db)).toEqual({
    soundEnabled: true,
    reducedMotion: true,
    notificationsEnabled: false,
    studySound: 'rain',
  });
  expect((await getStudyRules(db)).dailyLimitMinutes).toBe(90);
  expect(await getCoinBalance(db)).toBe(await getCoinBalance(old));
  expect(await getTotalXp(db)).toBe(55);
  expect(await getOwnedItems(db)).toContain('plant');
  const layout = await getLayout(db);
  expect(layout).toHaveLength(4);
  expect(layout).toContainEqual({ room: 'garden', itemId: 'plant', x: 0.25, y: 0.5, flipped: true });
  expect((await getTasks(db))[0]).toMatchObject({ title: "Learn 'tricky' words", doneAt: expect.any(String) });
  expect(await getCardSets(db)).toEqual(await getCardSets(old));
  expect((await getCardSets(db))[0]?.cards).toMatchObject([{ back: 'friend', known: true }]);
  // The PIN stays the one chosen on this iPad.
  expect(await getInstallId(db)).toBe(installId);
});

test('the restored app keeps working: new sessions earn, and old ones are not paid again', async () => {
  const db = await newInstall();
  await restoreBackup(db, viaFile(await createBackup(await usedInstall(), NOW)), NOW);
  const before = await getCoinBalance(db);
  await settleSessions(db, NOW);
  expect(await getCoinBalance(db)).toBe(before);
  await addSession(db, '2027-02-01', 10);
  expect(await getCoinBalance(db)).toBe(before + 3);
  expect(await migrate(db)).toBe(migrations.length);
});

test('restoring replaces what was there', async () => {
  const db = await usedInstall();
  const backup = viaFile(await createBackup(db, NOW));
  await addSession(db, '2027-02-01', 30);
  await addTask(db, { title: 'Extra', subjectId: 'math', ...ANY_TIME }, NOW);
  await restoreBackup(db, backup, NOW);
  expect(await dump(db)).toEqual(backup.tables);
});

test('a session in progress is left out', async () => {
  const db = await usedInstall();
  await db.runAsync(
    `INSERT INTO study_sessions (subject_id, status, target_seconds, started_at, last_resumed_at, local_date)
     VALUES ('math', 'running', 600, 'x', 'x', '2027-02-01')`,
    [],
  );
  expect((await createBackup(db, NOW)).tables.study_sessions).toHaveLength(2);
});

test.each<[string, (backup: Backup) => void]>([
  ['a broken rule', (backup) => void (backup.tables.study_sessions![0]!.credited_minutes = -5)],
  ['a missing link', (backup) => void (backup.tables.study_sessions![0]!.subject_id = 'nothing')],
  ['an unknown column', (backup) => void (backup.tables.tasks![0]!['title) VALUES (1); --'] = 'x')],
])('a damaged backup with %s changes nothing', async (_name, damage) => {
  const backup = viaFile(await createBackup(await usedInstall(), NOW));
  damage(backup);
  const db = await newInstall();
  await savePuppyName(db, 'Maple');
  const before = await dump(db);
  await expect(restoreBackup(db, backup, NOW)).rejects.toThrow();
  expect(await dump(db)).toEqual(before);
  expect(await migrate(db)).toBe(migrations.length);
});

test('other files and newer backups are refused before anything changes', async () => {
  const backup = await createBackup(await usedInstall(), NOW);
  const read = (change: object) => readBackup(JSON.stringify({ ...backup, ...change }));
  expect(readBackup('hello')).toEqual({ ok: false, reason: 'invalid' });
  expect(readBackup('[]')).toEqual({ ok: false, reason: 'invalid' });
  expect(read({ app: 'other' })).toEqual({ ok: false, reason: 'invalid' });
  expect(read({ tables: {} })).toEqual({ ok: false, reason: 'invalid' });
  expect(read({ tables: { ...backup.tables, sqlite_master: [] } })).toEqual({ ok: false, reason: 'invalid' });
  expect(read({ schemaVersion: migrations.length + 1 })).toEqual({ ok: false, reason: 'newer' });
});

test('the summary shows what the parent is about to restore', async () => {
  const old = await usedInstall();
  expect(summarize(await createBackup(old, NOW))).toEqual({
    createdAt: '2027-02-01T10:00:00.000Z',
    puppyName: 'Biscuit',
    minutes: 55,
    coins: await getCoinBalance(old),
  });
});
