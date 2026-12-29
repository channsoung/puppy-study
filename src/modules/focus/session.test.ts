import {
  catchUp,
  finishSession,
  getElapsedSeconds,
  getEndTime,
  getRemainingSeconds,
  pauseSession,
  resumeSession,
  startSession,
  toLocalDate,
  type Session,
} from './session';

const T0 = new Date(2027, 0, 15, 16, 0, 0).getTime();
const at = (minutes: number, seconds = 0) => T0 + (minutes * 60 + seconds) * 1000;
const begin = (minutes = 25): Session => ({ id: 1, ...startSession('reading', minutes, T0) });

test('counts down from saved times', () => {
  const session = begin(25);
  expect(getRemainingSeconds(session, T0)).toBe(1500);
  expect(getRemainingSeconds(session, at(10))).toBe(900);
  expect(getRemainingSeconds(session, at(24, 59.5))).toBe(1);
  expect(getRemainingSeconds(session, at(25))).toBe(0);
  expect(getRemainingSeconds(session, at(500))).toBe(0);
});

test('paused time is not counted, over several pauses', () => {
  let session = pauseSession(begin(25), at(5));
  expect(getElapsedSeconds(session, at(60))).toBe(300);
  session = pauseSession(resumeSession(session, at(60)), at(63));
  session = resumeSession(session, at(200));
  expect(getElapsedSeconds(session, at(202))).toBe(600);
  expect(getEndTime(session)).toBe(at(217));
});

test('pausing twice or resuming twice changes nothing', () => {
  const paused = pauseSession(begin(), at(5));
  expect(pauseSession(paused, at(9))).toBe(paused);
  const running = resumeSession(paused, at(10));
  expect(resumeSession(running, at(12))).toBe(running);
});

test('completes with the full time and the real end time, however late it is noticed', () => {
  const done = catchUp(begin(25), at(3000));
  expect(done).toMatchObject({ status: 'completed', creditedMinutes: 25, endedAt: at(25), lastResumedAt: null });
  expect(catchUp(done, at(4000))).toBe(done);
  expect(finishSession(done, at(4000))).toBe(done);
});

test('a paused session never completes by itself', () => {
  const paused = pauseSession(begin(10), at(9));
  expect(catchUp(paused, at(5000))).toBe(paused);
});

test.each([
  [0, 59.9, 'discarded', 0],
  [1, 0, 'finished_early', 1],
  [22, 40, 'finished_early', 22],
  [25, 0, 'completed', 25],
  [90, 0, 'completed', 25],
])('finishing after %i min %d s is %s with %i minutes', (minutes, seconds, status, credited) => {
  expect(finishSession(begin(25), at(minutes, seconds))).toMatchObject({ status, creditedMinutes: credited });
});

test('finishing while paused credits only focused time', () => {
  expect(finishSession(pauseSession(begin(25), at(7, 30)), at(90))).toMatchObject({
    status: 'finished_early',
    creditedMinutes: 7,
  });
});

test('a clock moved backward counts as zero and does not freeze the countdown', () => {
  const running = resumeSession(pauseSession(begin(25), at(5)), at(6));
  const earlier = at(-120);
  expect(getElapsedSeconds(running, earlier)).toBe(300);
  const fixed = catchUp(running, earlier);
  expect(getElapsedSeconds(fixed, earlier + 60_000)).toBe(360);
});

test('a session belongs to the local day it started', () => {
  const late = new Date(2027, 0, 31, 23, 50).getTime();
  const session = { id: 1, ...startSession('math', 25, late) };
  expect(catchUp(session, late + 30 * 60_000).localDate).toBe('2027-01-31');
  expect(toLocalDate(late + 30 * 60_000)).toBe('2027-02-01');
});
