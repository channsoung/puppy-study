import { syncLiveActivity } from './liveActivity';
import { finishSession, pauseSession, resumeSession, startSession, type Session } from './session';

const mockShow = jest.fn(async () => undefined);
const mockHide = jest.fn(async () => undefined);
jest.mock('expo', () => ({
  requireOptionalNativeModule: () => ({
    show: (...values: []) => mockShow(...values),
    hide: () => mockHide(),
  }),
}));

const T0 = Date.parse('2027-01-10T10:00:00.000Z');
const MINUTE = 60_000;
const session: Session = { ...startSession('math', 25, T0), id: 1 };

beforeEach(() => {
  jest.useFakeTimers({ now: T0 });
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());

test('shows when the session ends, and the time left while paused', async () => {
  await syncLiveActivity(session, 'Math');
  expect(mockShow).toHaveBeenLastCalledWith('Math', T0, T0 + 25 * MINUTE, null);

  const paused = pauseSession(session, T0 + 5 * MINUTE + 30_000);
  jest.setSystemTime(T0 + 9 * MINUTE);
  await syncLiveActivity(paused, 'Math');
  expect(mockShow).toHaveBeenLastCalledWith('Math', expect.any(Number), expect.any(Number), '19:30');

  // The four minutes of pause move the end.
  await syncLiveActivity(resumeSession(paused, T0 + 9 * MINUTE + 30_000), 'Math');
  expect(mockShow).toHaveBeenLastCalledWith('Math', T0 + 4 * MINUTE, T0 + 29 * MINUTE, null);
});

test('goes away when there is nothing to count', async () => {
  await syncLiveActivity(null, '');
  await syncLiveActivity(finishSession(session, T0 + 3 * MINUTE), 'Math');
  expect(mockHide).toHaveBeenCalledTimes(2);
  expect(mockShow).not.toHaveBeenCalled();
});

test('a problem on the lock screen never reaches the timer', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  mockShow.mockRejectedValueOnce(new Error('off'));
  await expect(syncLiveActivity(session, 'Math')).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});
