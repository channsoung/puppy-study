import { createBackup } from '@/modules/backup/backup';
import { ACHIEVEMENTS } from '@/modules/rewards/achievements';

import { migrate } from './migrate';
import { migrations } from './migrations';
import { getProfile } from './repositories/profile';
import { getCoinBalance, getProgressSummary, getTotalXp, settleSessions } from './repositories/rewards';
import { getLayout, getOwnedItems } from './repositories/room';
import { getSettings } from './repositories/settings';
import { getTasks } from './repositories/tasks';
import { createTestDatabase } from './testDatabase';
import type { Database } from './types';

const NOW = Date.parse('2027-01-10T10:00:00.000Z');

const addSession = (db: Database, date: string, minutes: number, subject = 'math') =>
  db.runAsync(
    `INSERT INTO study_sessions
       (subject_id, status, target_seconds, accumulated_seconds, started_at, ended_at, local_date, credited_minutes, acknowledged_at)
     VALUES (?, 'completed', ?, ?, 'x', 'x', ?, ?, 'x')`,
    [subject, minutes * 60, minutes * 60, date, minutes],
  );

/** What a child could have done in each version, written the way that version saved it. */
const USE: ((db: Database) => Promise<unknown>)[] = [
  async (db) => {
    await db.runAsync("UPDATE app_profile SET puppy_name = 'Biscuit', onboarded_at = 'x' WHERE id = 1", []);
    await db.runAsync('UPDATE app_settings SET reduced_motion = 1 WHERE id = 1', []);
  },
  (db) => addSession(db, '2027-01-02', 30),
  async (db) => {
    await addSession(db, '2027-01-03', 25);
    // Version 3 had no trophies, so today's settleSessions cannot run on it.
    await db.runAsync("UPDATE study_sessions SET rewarded_at = 'x', coin_rate = 2", []);
    await db.runAsync(
      `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
       VALUES ('earn', 6, 'study_session', '1', '2027-01-02', 'x'), ('earn', 5, 'study_session', '2', '2027-01-03', 'x')`,
      [],
    );
    await db.runAsync('UPDATE puppy_progress SET total_xp = 55 WHERE id = 1', []);
    await db.runAsync(
      `INSERT INTO user_achievements (achievement_id, session_id, unlocked_at)
       VALUES ('first-session', 1, 'x'), ('first-goal', 1, 'x')`,
      [],
    );
  },
  async (db) => {
    await db.runAsync(
      `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
       VALUES ('spend', -5, 'catalog_item', 'ball', '2027-01-03', 'x')`,
      [],
    );
    await db.runAsync("INSERT INTO inventory (catalog_item_id, acquired_at) VALUES ('ball', 'x')", []);
    await db.runAsync('UPDATE room_layout SET x = 0.25, flipped = 1 WHERE id = 1', []);
  },
  (db) =>
    db.runAsync(
      `INSERT INTO tasks (title, subject_id, completed_at, created_at)
       VALUES ('First', 'math', NULL, '2027-01-01T00:00:00.000Z'), ('Second', 'math', NULL, 'x'), ('Done', 'math', 'x', 'x')`,
      [],
    ),
];

test.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('updating straight from version %i keeps everything', async (version) => {
  const db = createTestDatabase();
  for (let step = 1; step <= version; step += 1) {
    await migrate(db, migrations.slice(0, step));
    await USE[step - 1]?.(db);
  }
  expect(await migrate(db)).toBe(migrations.length);
  await settleSessions(db, NOW);

  expect(await getProfile(db)).toMatchObject({ puppyName: 'Biscuit', onboardedAt: 'x' });
  expect((await getSettings(db)).reducedMotion).toBe(true);
  const minutes = version >= 3 ? 55 : version === 2 ? 30 : 0;
  expect(await getTotalXp(db)).toBe(minutes);
  const earned = version >= 3 ? 11 : version === 2 ? 6 : 0;
  expect(await getCoinBalance(db)).toBe(earned - (version >= 4 ? 5 : 0));
  const owned = await getOwnedItems(db);
  const trophies = owned.filter((id) => id.startsWith('trophy-'));
  // Whether the badges came before or after trophies existed.
  expect(trophies.sort()).toEqual(version >= 2 ? ['trophy-first-goal', 'trophy-first-session'] : []);
  expect(owned.length - trophies.length).toBe(version >= 4 ? 4 : 3);
  expect((await getLayout(db)).every(({ room }) => room === 'bedroom')).toBe(true);
  if (version >= 4) expect((await getLayout(db)).some(({ x, flipped }) => x === 0.25 && flipped)).toBe(true);
  // The order from before lists had an order: newest first.
  expect((await getTasks(db)).map(({ title }) => title)).toEqual(version >= 5 ? ['Done', 'Second', 'First'] : []);
  expect((await getTasks(db)).every(({ dueOn, repeatDays }) => dueOn === null && repeatDays === 0)).toBe(true);
  expect(await db.getAllAsync('PRAGMA foreign_key_check', [])).toEqual([]);
});

test('ten years of study still opens quickly', async () => {
  const db = createTestDatabase();
  await migrate(db);
  await db.withTransactionAsync(async () => {
    for (let day = 0; day < 3650; day += 1) {
      const date = new Date(Date.UTC(2017, 0, 1 + day)).toISOString().slice(0, 10);
      for (let session = 0; session < 2; session += 1) {
        await addSession(db, date, 25, ['reading', 'math', 'writing'][(day + session) % 3]);
      }
    }
    await settleSessions(db, NOW);
  });
  const start = performance.now();
  const summary = await getProgressSummary(db, ['2026-12-28', '2026-12-29']);
  const backup = JSON.stringify(await createBackup(db, NOW));
  const time = performance.now() - start;
  expect(summary.totalXp).toBe(3650 * 50);
  expect(summary.badgeIds).toHaveLength(ACHIEVEMENTS.length);
  // Must stay well under the size a restore accepts.
  expect(backup.length).toBeLessThan(10_000_000);
  expect(time).toBeLessThan(2000);
  console.info(`Ten years: ${Math.round(time)} ms, ${(backup.length / 1e6).toFixed(1)} MB`);
}, 60_000);
