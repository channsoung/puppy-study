import { migrate } from '@/database/migrate';
import { migrations } from '@/database/migrations';
import {
  addStudyTime,
  getCoinBalance,
  getStudyEntries,
  settleSessions,
  shortenSession,
} from '@/database/repositories/rewards';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';
import { useFocusStore } from '@/modules/focus/store';

import { selectMinutesToday, useProgressStore } from './store';

let mockDb: Database;
jest.mock('@/modules/sound/sounds', () => ({ playSound: jest.fn() }));
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));
jest.mock('@/modules/focus/notifications', () => ({
  askToNotify: async () => undefined,
  syncEndNotification: async () => undefined,
}));

const T0 = new Date(2027, 0, 15, 9, 0, 0).getTime();
let now = T0;
const wait = (minutes: number) => {
  now += minutes * 60_000;
  jest.setSystemTime(now);
};
const focus = () => useFocusStore.getState();
const progress = () => useProgressStore.getState();

async function relaunch() {
  useFocusStore.setState({ status: 'loading', subjects: [], session: null, reward: null });
  await focus().load();
}

async function study(subject: string, target: number, minutes = target) {
  expect(await focus().start(subject, target)).toBe(true);
  wait(minutes);
  await focus().finish();
  const { reward } = focus();
  await focus().closeResult();
  return reward;
}

const ledger = () =>
  mockDb.getAllAsync<{ amount: number; reference_id: string }>(
    'SELECT amount, reference_id FROM reward_transactions ORDER BY id',
    [],
  );

beforeEach(async () => {
  now = T0;
  jest.useFakeTimers({ now, doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  mockDb = createTestDatabase();
  await migrate(mockDb);
  await relaunch();
});
afterEach(() => jest.useRealTimers());

test('a finished session pays coins, points, and a first badge', async () => {
  expect(await study('reading', 25)).toEqual({
    coins: 5,
    newLevel: null,
    goalReached: null,
    badgeIds: ['first-session'],
  });
  expect(progress()).toMatchObject({ coins: 5, totalXp: 25, sessionsToday: 1 });
  expect(selectMinutesToday(progress())).toBe(25);
});

test('one session can never be paid twice', async () => {
  await focus().start('reading', 10);
  wait(500);
  await Promise.all([focus().checkTime(), focus().finish(), focus().checkTime()]);
  await relaunch();
  await relaunch();
  await mockDb.withTransactionAsync(() => settleSessions(mockDb, now));

  expect(await ledger()).toEqual([{ amount: 2, reference_id: '1' }]);
  expect(progress()).toMatchObject({ coins: 2, totalXp: 10 });
  // The reward is still there for the result screen.
  expect(focus().reward?.coins).toBe(2);

  await expect(
    mockDb.runAsync(
      `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
       VALUES ('earn', 2, 'study_session', '1', 'x', 'x')`,
      [],
    ),
  ).rejects.toThrow();
});

test('if paying fails, the session does not end, and it can be tried again', async () => {
  await focus().start('reading', 10);
  wait(10);
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  await mockDb.execAsync('ALTER TABLE puppy_progress RENAME TO hidden');
  expect(await focus().checkTime()).toBe(false);
  expect(await ledger()).toEqual([]);
  expect(focus().session?.status).toBe('running');

  await mockDb.execAsync('ALTER TABLE hidden RENAME TO puppy_progress');
  expect(await focus().checkTime()).toBe(true);
  expect(focus()).toMatchObject({ session: { status: 'completed' }, reward: { coins: 2 } });
  expect(await ledger()).toHaveLength(1);
  quiet.mockRestore();
});

test('the balance is the sum of the ledger, and stops at the daily coin limit', async () => {
  await mockDb.runAsync('UPDATE app_settings SET daily_coin_limit = 5', []);
  const coins = [];
  for (const minutes of [15, 15, 15]) coins.push((await study('math', minutes))?.coins);
  expect(coins).toEqual([3, 2, 0]);
  expect(await getCoinBalance(mockDb)).toBe(5);
  expect((await ledger()).reduce((sum, { amount }) => sum + amount, 0)).toBe(5);
  // Points still count after coins stop.
  expect(progress().totalXp).toBe(45);

  wait(24 * 60);
  expect((await study('math', 15))?.coins).toBe(3);
});

test('the daily study limit refuses a session that would pass it, until the next day', async () => {
  await study('reading', 30);
  await study('reading', 25);
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(await focus().start('reading', 10)).toBe(false);
  quiet.mockRestore();

  wait(24 * 60);
  expect(await focus().start('reading', 10)).toBe(true);
});

test('the goal and a new level are celebrated once', async () => {
  expect(await study('reading', 25)).toMatchObject({ goalReached: null });
  expect(await study('math', 10)).toMatchObject({ goalReached: 30, badgeIds: ['first-goal'] });
  expect(await study('writing', 25)).toMatchObject({ goalReached: null, badgeIds: ['three-subjects', 'one-hour'] });
  wait(24 * 60);
  expect(await study('math', 30)).toMatchObject({ newLevel: null });
  expect(await study('math', 15)).toMatchObject({ newLevel: 2 });
  expect(await study('math', 10)).toMatchObject({ newLevel: null });
});

test('a session over midnight belongs to the day it began', async () => {
  wait(14 * 60 + 50);
  await study('reading', 25);
  expect(new Date(now).getDate()).toBe(16);
  expect(progress().days.slice(-2)).toEqual([
    { date: '2027-01-15', minutes: 25 },
    { date: '2027-01-16', minutes: 0 },
  ]);
  expect(progress().sessionsToday).toBe(0);
  expect(progress().subjects).toEqual([{ id: 'reading', name: 'Reading', color: 'peach', minutes: 25 }]);
});

test('a session under a minute earns nothing', async () => {
  expect(await study('reading', 10, 0.5)).toBeNull();
  expect(await ledger()).toEqual([]);
  expect(progress()).toMatchObject({ coins: 0, totalXp: 0, badgeIds: [] });
});

test('sessions from before rewards existed are paid once after the update', async () => {
  mockDb = createTestDatabase();
  await migrate(mockDb, migrations.slice(0, 2));
  await mockDb.runAsync(
    `INSERT INTO study_sessions
       (subject_id, status, target_seconds, accumulated_seconds, started_at, ended_at, local_date, credited_minutes, acknowledged_at)
     VALUES ('reading', 'completed', 900, 900, 'x', 'x', '2027-01-14', 15, 'x'),
            ('math', 'discarded', 900, 20, 'x', 'x', '2027-01-14', 0, NULL)`,
    [],
  );
  await migrate(mockDb);
  await relaunch();
  await relaunch();
  expect(await ledger()).toEqual([{ amount: 3, reference_id: '1' }]);
  expect(progress()).toMatchObject({ coins: 3, totalXp: 15 });
  expect(focus().session).toBeNull();
});

test('a shorter session gives the day its time back, and keeps what was earned', async () => {
  await study('reading', 30);
  const before = progress();
  await shortenSession(mockDb, 1, 12);
  // Longer is not possible, so nothing is paid twice.
  await shortenSession(mockDb, 1, 25);
  await progress().refresh();
  expect(selectMinutesToday(progress())).toBe(12);
  expect(progress()).toMatchObject({ coins: before.coins, totalXp: 30, badgeIds: before.badgeIds });

  await shortenSession(mockDb, 1, 0);
  await progress().refresh();
  expect(progress()).toMatchObject({ coins: before.coins, totalXp: 30, sessionsToday: 0 });
  expect(await getStudyEntries(mockDb, '2027-01-01', '2027-01-31')).toEqual([]);
});

test('added time is paid once, within the coin limit of its own day', async () => {
  await addStudyTime(mockDb, { date: '2027-01-14', subjectId: 'math', minutes: 120 }, now);
  await addStudyTime(mockDb, { date: '2027-01-14', subjectId: 'reading', minutes: 10 }, now);
  await relaunch();
  // Nothing is left on screen for the child to close.
  expect(focus().session).toBeNull();
  expect(progress()).toMatchObject({ coins: 20, totalXp: 130 });
  expect(selectMinutesToday(progress())).toBe(0);
  expect(await getStudyEntries(mockDb, '2027-01-09', '2027-01-15')).toEqual([
    { id: 2, date: '2027-01-14', subject: 'Reading', minutes: 10 },
    { id: 1, date: '2027-01-14', subject: 'Math', minutes: 120 },
  ]);
});
