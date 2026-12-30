/** Timer rules. Everything is calculated from saved times, never from a running counter. */

export type SessionStatus = 'running' | 'paused' | 'completed' | 'finished_early' | 'discarded';

export interface Session {
  id: number;
  subjectId: string;
  status: SessionStatus;
  targetSeconds: number;
  /** Focused time saved before the current running stretch. */
  accumulatedSeconds: number;
  /** Times are milliseconds since 1970. */
  startedAt: number;
  /** Start of the current running stretch. Null unless running. */
  lastResumedAt: number | null;
  endedAt: number | null;
  /** The child's calendar day when the session began, as YYYY-MM-DD. */
  localDate: string;
  creditedMinutes: number;
  /** A stopwatch. It counts up, and its target is only where it stops by itself. */
  openEnded: boolean;
}

export type NewSession = Omit<Session, 'id'>;

export const SESSION_MINUTES = [10, 15, 25, 30] as const;

export function toLocalDate(time: number): string {
  const date = new Date(time);
  const two = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** The last seven calendar days, ending today. */
export function getLastDays(now: number, count = 7): string[] {
  const today = new Date(now);
  return Array.from({ length: count }, (_, index) =>
    // Noon avoids days that are 23 or 25 hours long.
    toLocalDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - (count - 1 - index), 12).getTime()),
  );
}

export function startSession(subjectId: string, minutes: number, now: number, openEnded = false): NewSession {
  return {
    subjectId,
    status: 'running',
    targetSeconds: minutes * 60,
    accumulatedSeconds: 0,
    startedAt: now,
    lastResumedAt: now,
    endedAt: null,
    localDate: toLocalDate(now),
    creditedMinutes: 0,
    openEnded,
  };
}

export const isActive = (session: Session) => session.status === 'running' || session.status === 'paused';

export function getElapsedSeconds(session: NewSession, now: number): number {
  // If the clock moved backward, this stretch counts as zero.
  const stretch = session.lastResumedAt === null ? 0 : Math.max(0, now - session.lastResumedAt) / 1000;
  return Math.min(session.accumulatedSeconds + stretch, session.targetSeconds);
}

/** Whole seconds to show. Reaches zero only when the time is really up. */
export function getRemainingSeconds(session: NewSession, now: number): number {
  return Math.ceil(session.targetSeconds - getElapsedSeconds(session, now));
}

/** When a running session will reach its target. */
export function getEndTime(session: Session): number | null {
  if (session.lastResumedAt === null) return null;
  return session.lastResumedAt + (session.targetSeconds - session.accumulatedSeconds) * 1000;
}

export function pauseSession(session: Session, now: number): Session {
  if (session.status !== 'running') return session;
  return { ...session, status: 'paused', accumulatedSeconds: getElapsedSeconds(session, now), lastResumedAt: null };
}

export function resumeSession(session: Session, now: number): Session {
  if (session.status !== 'paused') return session;
  return { ...session, status: 'running', lastResumedAt: now };
}

/**
 * Brings a saved session up to date: completes it if its time is up, and restarts the current
 * stretch if the clock moved backward, so the countdown never freezes.
 */
export function catchUp(session: Session, now: number): Session {
  if (session.status !== 'running' || session.lastResumedAt === null) return session;
  if (now < session.lastResumedAt) return { ...session, lastResumedAt: now };
  if (getElapsedSeconds(session, now) < session.targetSeconds) return session;
  return {
    ...session,
    status: 'completed',
    accumulatedSeconds: session.targetSeconds,
    lastResumedAt: null,
    endedAt: getEndTime(session),
    creditedMinutes: Math.floor(session.targetSeconds / 60),
  };
}

/**
 * Ends a session at the child's request. Whole minutes count. Under one minute is discarded. A
 * stopwatch has no planned length, so stopping it is never early.
 */
export function finishSession(session: Session, now: number): Session {
  const current = catchUp(session, now);
  if (!isActive(current)) return current;
  const elapsed = getElapsedSeconds(current, now);
  const minutes = Math.floor(elapsed / 60);
  return {
    ...current,
    status: minutes < 1 ? 'discarded' : current.openEnded ? 'completed' : 'finished_early',
    accumulatedSeconds: elapsed,
    lastResumedAt: null,
    endedAt: now,
    creditedMinutes: minutes,
  };
}
