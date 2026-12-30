import type { NewSession, Session, SessionStatus } from '@/modules/focus/session';

import type { Database, SqlValue } from '../types';

export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
  favorite: boolean;
}

interface SessionRow {
  id: number;
  subject_id: string;
  status: SessionStatus;
  target_seconds: number;
  accumulated_seconds: number;
  started_at: string;
  last_resumed_at: string | null;
  ended_at: string | null;
  local_date: string;
  credited_minutes: number;
  open_ended: number;
}

const toText = (time: number | null) => (time === null ? null : new Date(time).toISOString());
const toTime = (text: string | null) => (text === null ? null : Date.parse(text));

const fromRow = (row: SessionRow): Session => ({
  id: row.id,
  subjectId: row.subject_id,
  status: row.status,
  targetSeconds: row.target_seconds,
  accumulatedSeconds: row.accumulated_seconds,
  startedAt: Date.parse(row.started_at),
  lastResumedAt: toTime(row.last_resumed_at),
  endedAt: toTime(row.ended_at),
  localDate: row.local_date,
  creditedMinutes: row.credited_minutes,
  openEnded: row.open_ended === 1,
});

/** Favorites come first. */
export async function getSubjects(db: Database): Promise<Subject[]> {
  const rows = await db.getAllAsync<Omit<Subject, 'favorite'> & { favorite: number }>(
    `SELECT id, name, color, icon, favorite FROM study_subjects WHERE archived_at IS NULL
     ORDER BY favorite DESC, sort_order`,
    [],
  );
  return rows.map((row) => ({ ...row, favorite: row.favorite === 1 }));
}

export async function saveFavorites(db: Database, ids: readonly string[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE study_subjects SET favorite = 0', []);
    for (const id of ids) await db.runAsync('UPDATE study_subjects SET favorite = 1 WHERE id = ?', [id]);
  });
}

/** The session in progress, or one that ended before the child saw the result. */
export async function getOpenSession(db: Database): Promise<Session | null> {
  const row = await db.getFirstAsync<SessionRow>(
    `SELECT * FROM study_sessions
     WHERE status IN ('running', 'paused')
        OR (status IN ('completed', 'finished_early') AND acknowledged_at IS NULL)
     ORDER BY status IN ('running', 'paused') DESC, id DESC
     LIMIT 1`,
    [],
  );
  return row && fromRow(row);
}

/** Fails if another session is already in progress. */
export async function insertSession(db: Database, session: NewSession): Promise<Session> {
  const params: SqlValue[] = [
    session.subjectId,
    session.status,
    session.targetSeconds,
    session.accumulatedSeconds,
    toText(session.startedAt),
    toText(session.lastResumedAt),
    session.localDate,
    session.openEnded ? 1 : 0,
  ];
  const row = await db.getFirstAsync<SessionRow>(
    `INSERT INTO study_sessions
       (subject_id, status, target_seconds, accumulated_seconds, started_at, last_resumed_at, local_date, open_ended)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    params,
  );
  if (!row) throw new Error('The session was not saved.');
  return fromRow(row);
}

/**
 * Saves a change to a session in progress. Returns false if it had already ended, which is what
 * makes completion happen only once.
 */
export async function updateActiveSession(db: Database, session: Session): Promise<boolean> {
  const result = await db.runAsync(
    `UPDATE study_sessions
     SET status = ?, accumulated_seconds = ?, last_resumed_at = ?, ended_at = ?, credited_minutes = ?
     WHERE id = ? AND status IN ('running', 'paused')`,
    [
      session.status,
      session.accumulatedSeconds,
      toText(session.lastResumedAt),
      toText(session.endedAt),
      session.creditedMinutes,
      session.id,
    ],
  );
  return Number(result.changes) === 1;
}

/** Records that the child has seen the result. */
export async function acknowledgeSessions(db: Database, now: number): Promise<void> {
  await db.runAsync(
    'UPDATE study_sessions SET acknowledged_at = ? WHERE ended_at IS NOT NULL AND acknowledged_at IS NULL',
    [toText(now)],
  );
}
