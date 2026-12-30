import { migrate } from '@/database/migrate';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';

import { syncEndNotification } from './notifications';
import { useFocusStore } from './store';

let mockDb: Database;
jest.mock('@/modules/sound/sounds', () => ({ playSound: jest.fn() }));
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));
jest.mock('./notifications', () => ({
  askToNotify: jest.fn(async () => undefined),
  syncEndNotification: jest.fn(async () => undefined),
}));

const T0 = new Date(2027, 0, 15, 16, 0, 0).getTime();
const store = () => useFocusStore.getState();
const setTime = (minutes: number) => jest.setSystemTime(T0 + minutes * 60_000);

/** What happens when the app is closed and opened again: only the database survives. */
async function relaunch() {
  useFocusStore.setState({ status: 'loading', subjects: [], session: null, reward: null });
  await store().load();
}

async function rows() {
  return mockDb.getAllAsync<{ status: string; credited_minutes: number; ended_at: string }>(
    'SELECT status, credited_minutes, ended_at FROM study_sessions ORDER BY id',
    [],
  );
}

beforeEach(async () => {
  jest.useFakeTimers({ now: T0, doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  mockDb = createTestDatabase();
  await migrate(mockDb);
  await relaunch();
});
afterEach(() => jest.useRealTimers());

test('offers the default subjects in order', () => {
  expect(store().subjects.map((subject) => subject.name)).toEqual(['Reading', 'Math', 'Writing', 'Homework', 'Other']);
});

test('a running countdown continues while the app is closed', async () => {
  await store().start('reading', 25);
  setTime(10);
  await relaunch();
  expect(store().session).toMatchObject({ status: 'running', lastResumedAt: T0 });
});

test('a countdown that ends while the app is closed completes once', async () => {
  await store().start('reading', 25);
  setTime(300);
  await relaunch();
  expect(store().session).toMatchObject({ status: 'completed', creditedMinutes: 25 });

  await Promise.all([store().checkTime(), store().finish(), store().checkTime()]);
  await relaunch();
  expect(await rows()).toEqual([
    { status: 'completed', credited_minutes: 25, ended_at: new Date(T0 + 25 * 60_000).toISOString() },
  ]);
});

test('the result is shown again until the child closes it', async () => {
  await store().start('math', 10);
  setTime(11);
  await store().checkTime();
  await relaunch();
  expect(store().session?.status).toBe('completed');

  await store().closeResult();
  await relaunch();
  expect(store().session).toBeNull();
});

test('a pause survives closing the app', async () => {
  await store().start('math', 15);
  setTime(4);
  await store().pause();
  setTime(500);
  await relaunch();
  expect(store().session).toMatchObject({ status: 'paused', accumulatedSeconds: 240 });

  await store().resume();
  setTime(511);
  await store().checkTime();
  expect(store().session).toMatchObject({ status: 'completed', creditedMinutes: 15 });
});

test('a double tap on Start makes one session', async () => {
  await Promise.all([store().start('reading', 10), store().start('math', 30)]);
  expect(await rows()).toHaveLength(1);
});

test('the database itself refuses a second active session', async () => {
  await store().start('reading', 10);
  await expect(
    mockDb.runAsync(
      `INSERT INTO study_sessions (subject_id, status, target_seconds, started_at, last_resumed_at, local_date)
       VALUES ('math', 'running', 600, 'x', 'x', 'x')`,
      [],
    ),
  ).rejects.toThrow();
});

test('under a minute is discarded and never shown as a result', async () => {
  await store().start('reading', 10);
  setTime(0.5);
  await store().finish();
  expect(store().session?.status).toBe('discarded');
  await relaunch();
  expect(store().session).toBeNull();
});

test('the notification follows start, pause, resume, and finish', async () => {
  const sync = jest.mocked(syncEndNotification);
  sync.mockClear();
  await store().start('reading', 10);
  await store().pause();
  await store().resume();
  setTime(3);
  await store().finish();
  expect(sync.mock.calls.map(([session]) => session?.status)).toEqual([
    'running',
    'paused',
    'running',
    'finished_early',
  ]);
});

test('a failed save is reported and leaves the timer as it was', async () => {
  await store().start('reading', 10);
  const before = store().session;
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  jest.spyOn(mockDb, 'runAsync').mockRejectedValueOnce(new Error('disk full'));
  expect(await store().pause()).toBe(false);
  expect(store().session).toBe(before);
  expect(await store().pause()).toBe(true);
  quiet.mockRestore();
});

test('a stopwatch survives closing the app, and is never "early"', async () => {
  await store().start('math', 25);
  setTime(25);
  await store().checkTime();
  await store().closeResult();

  // 35 of the 60 minutes are left, and that is where it stops by itself.
  await store().start('reading', null);
  expect(store().session).toMatchObject({ openEnded: true, targetSeconds: 35 * 60 });
  setTime(37);
  await relaunch();
  await store().finish();
  expect(store().session).toMatchObject({ status: 'completed', openEnded: true, creditedMinutes: 12 });
  await store().closeResult();

  await store().start('reading', null);
  setTime(300);
  await relaunch();
  expect(store().session).toMatchObject({ status: 'completed', creditedMinutes: 23 });
  await store().closeResult();

  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(await store().start('reading', null)).toBe(false);
  error.mockRestore();
});
