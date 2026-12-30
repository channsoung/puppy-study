import { ACHIEVEMENTS } from '@/modules/rewards/achievements';
import { getCoins, getLevel, type StudyRules } from '@/modules/rewards/rules';

import type { Database } from '../types';

export async function getStudyRules(db: Database): Promise<StudyRules> {
  const row = await db.getFirstAsync<StudyRules>(
    `SELECT daily_limit_minutes AS dailyLimitMinutes, daily_goal_minutes AS dailyGoalMinutes,
            daily_coin_limit AS dailyCoinLimit, coins_per_ten_minutes AS coinsPerTenMinutes
     FROM app_settings WHERE id = 1`,
    [],
  );
  if (!row) throw new Error('The settings row is missing.');
  return { ...row };
}

async function getNumber(db: Database, sql: string, params: (string | number)[]): Promise<number> {
  return (await db.getFirstAsync<{ value: number }>(sql, params))?.value ?? 0;
}

export const getMinutesOn = (db: Database, localDate: string) =>
  getNumber(db, 'SELECT COALESCE(SUM(credited_minutes), 0) AS value FROM study_sessions WHERE local_date = ?', [
    localDate,
  ]);

/** Always the sum of the ledger, so it cannot drift. */
export const getCoinBalance = (db: Database) =>
  getNumber(db, 'SELECT COALESCE(SUM(amount), 0) AS value FROM reward_transactions', []);

export const getTotalXp = (db: Database) =>
  getNumber(db, 'SELECT total_xp AS value FROM puppy_progress WHERE id = 1', []);

/**
 * Pays every ended session that has not been paid: coins, XP, and badges with their trophies.
 * Call it inside the transaction that ends a session, so both happen or neither does. Calling it
 * again does nothing.
 */
export async function settleSessions(db: Database, now: number): Promise<void> {
  const unpaid = await db.getAllAsync<{ id: number; localDate: string; minutes: number }>(
    `SELECT id, local_date AS localDate, credited_minutes AS minutes FROM study_sessions
     WHERE status IN ('completed', 'finished_early') AND credited_minutes > 0 AND rewarded_at IS NULL
     ORDER BY id`,
    [],
  );
  if (unpaid.length === 0) return;

  const rules = await getStudyRules(db);
  const time = new Date(now).toISOString();

  for (const { id, localDate, minutes } of unpaid) {
    const paid = await db.runAsync(
      'UPDATE study_sessions SET rewarded_at = ?, coin_rate = ? WHERE id = ? AND rewarded_at IS NULL',
      [time, rules.coinsPerTenMinutes, id],
    );
    if (Number(paid.changes) !== 1) continue;

    const earnedThatDay = await getNumber(
      db,
      "SELECT COALESCE(SUM(amount), 0) AS value FROM reward_transactions WHERE type = 'earn' AND local_date = ?",
      [localDate],
    );
    const coins = getCoins(minutes, earnedThatDay, rules);
    if (coins > 0) {
      await db.runAsync(
        `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
         VALUES ('earn', ?, 'study_session', ?, ?, ?)`,
        [coins, String(id), localDate, time],
      );
    }
    await db.runAsync('UPDATE puppy_progress SET total_xp = total_xp + ? WHERE id = 1', [minutes]);

    const totals = await db.getFirstAsync<{ sessions: number; minutes: number; subjects: number; thatDay: number }>(
      `SELECT COUNT(*) AS sessions, SUM(credited_minutes) AS minutes, COUNT(DISTINCT subject_id) AS subjects,
              SUM(CASE WHEN local_date = ? THEN credited_minutes ELSE 0 END) AS thatDay
       FROM study_sessions WHERE rewarded_at IS NOT NULL AND credited_minutes > 0`,
      [localDate],
    );
    if (!totals) continue;
    const stats = { ...totals, goalReached: totals.thatDay >= rules.dailyGoalMinutes };
    for (const achievement of ACHIEVEMENTS) {
      if (!achievement.isEarned(stats)) continue;
      await db.runAsync(
        'INSERT OR IGNORE INTO user_achievements (achievement_id, session_id, unlocked_at) VALUES (?, ?, ?)',
        [achievement.id, id, time],
      );
      await db.runAsync('INSERT OR IGNORE INTO inventory (catalog_item_id, acquired_at) VALUES (?, ?)', [
        `trophy-${achievement.id}`,
        time,
      ]);
    }
  }
}

/** What one session earned, for the result screen. */
export interface SessionReward {
  coins: number;
  /** The level reached because of this session, or null. */
  newLevel: number | null;
  /** The daily goal, if this session reached it, or null. */
  goalReached: number | null;
  badgeIds: string[];
}

export async function getSessionReward(
  db: Database,
  session: { id: number; localDate: string; creditedMinutes: number },
): Promise<SessionReward> {
  const coins = await getNumber(
    db,
    `SELECT amount AS value FROM reward_transactions
     WHERE type = 'earn' AND reference_type = 'study_session' AND reference_id = ?`,
    [String(session.id)],
  );
  const badges = await db.getAllAsync<{ id: string }>(
    'SELECT achievement_id AS id FROM user_achievements WHERE session_id = ?',
    [session.id],
  );
  const { dailyGoalMinutes: goal } = await getStudyRules(db);
  const thatDay = await getMinutesOn(db, session.localDate);
  const xp = await getTotalXp(db);
  const { level } = getLevel(xp);
  return {
    coins,
    newLevel: level > getLevel(xp - session.creditedMinutes).level ? level : null,
    goalReached: thatDay >= goal && thatDay - session.creditedMinutes < goal ? goal : null,
    badgeIds: badges.map(({ id }) => id),
  };
}

export interface StudyEntry {
  id: number;
  date: string;
  subject: string;
  minutes: number;
}

/** Sessions the child has finished and seen, newest first. */
export const getStudyEntries = (db: Database, from: string, to: string) =>
  db.getAllAsync<StudyEntry>(
    `SELECT session.id, session.local_date AS date, subject.name AS subject, session.credited_minutes AS minutes
     FROM study_sessions AS session JOIN study_subjects AS subject ON subject.id = session.subject_id
     WHERE session.credited_minutes > 0 AND session.acknowledged_at IS NOT NULL AND session.local_date BETWEEN ? AND ?
     ORDER BY session.local_date DESC, session.id DESC`,
    [from, to],
  );

/**
 * Makes a session shorter. Zero takes it out of the study time, but keeps the row, because rewards
 * refer to it. Coins, points and badges stay: the child may have used them already.
 */
export async function shortenSession(db: Database, id: number, minutes: number): Promise<void> {
  await db.runAsync(
    'UPDATE study_sessions SET credited_minutes = ? WHERE id = ? AND ended_at IS NOT NULL AND credited_minutes > ?',
    [minutes, id, minutes],
  );
}

/** Study time without the timer. It is paid like any other session. */
export async function addStudyTime(
  db: Database,
  { date, subjectId, minutes }: { date: string; subjectId: string; minutes: number },
  now: number,
): Promise<void> {
  const time = new Date(now).toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO study_sessions
         (subject_id, status, target_seconds, accumulated_seconds, started_at, ended_at, local_date,
          credited_minutes, acknowledged_at)
       VALUES (?, 'completed', ?, ?, ?, ?, ?, ?, ?)`,
      [subjectId, minutes * 60, minutes * 60, time, time, date, minutes, time],
    );
    await settleSessions(db, now);
  });
}

export interface StudyDay {
  date: string;
  minutes: number;
  /** Most studied first. */
  subjects: { name: string; minutes: number }[];
}

/** The days with study time in a range, and the first day ever studied. */
export async function getStudyDays(
  db: Database,
  from: string,
  to: string,
): Promise<{ days: Map<string, StudyDay>; first: string | null }> {
  const rows = await db.getAllAsync<{ date: string; name: string; minutes: number }>(
    `SELECT session.local_date AS date, subject.name, SUM(session.credited_minutes) AS minutes
     FROM study_sessions AS session JOIN study_subjects AS subject ON subject.id = session.subject_id
     WHERE session.credited_minutes > 0 AND session.local_date BETWEEN ? AND ?
     GROUP BY session.local_date, subject.id ORDER BY minutes DESC, subject.sort_order`,
    [from, to],
  );
  const days = new Map<string, StudyDay>();
  for (const { date, name, minutes } of rows) {
    const day = days.get(date) ?? { date, minutes: 0, subjects: [] };
    day.minutes += minutes;
    day.subjects.push({ name, minutes });
    days.set(date, day);
  }
  const start = await db.getFirstAsync<{ first: string | null }>(
    'SELECT MIN(local_date) AS first FROM study_sessions WHERE credited_minutes > 0',
    [],
  );
  return { days, first: start?.first ?? null };
}

export interface ProgressSummary {
  coins: number;
  totalXp: number;
  rules: StudyRules;
  /** Oldest first. The last one is today. */
  days: { date: string; minutes: number }[];
  sessionsToday: number;
  /** Most studied first, over the same days. */
  subjects: { id: string; name: string; color: string; minutes: number }[];
  badgeIds: string[];
}

export async function getProgressSummary(db: Database, dates: string[]): Promise<ProgressSummary> {
  const first = dates[0] ?? '';
  const today = dates[dates.length - 1] ?? '';
  const minutes = await db.getAllAsync<{ date: string; minutes: number; sessions: number }>(
    `SELECT local_date AS date, SUM(credited_minutes) AS minutes, COUNT(*) AS sessions FROM study_sessions
     WHERE credited_minutes > 0 AND local_date BETWEEN ? AND ? GROUP BY local_date`,
    [first, today],
  );
  const subjects = await db.getAllAsync<ProgressSummary['subjects'][number]>(
    `SELECT subject.id, subject.name, subject.color, SUM(session.credited_minutes) AS minutes
     FROM study_sessions AS session JOIN study_subjects AS subject ON subject.id = session.subject_id
     WHERE session.credited_minutes > 0 AND session.local_date BETWEEN ? AND ?
     GROUP BY subject.id ORDER BY minutes DESC, subject.sort_order`,
    [first, today],
  );
  const badges = await db.getAllAsync<{ id: string }>('SELECT achievement_id AS id FROM user_achievements', []);
  return {
    coins: await getCoinBalance(db),
    totalXp: await getTotalXp(db),
    rules: await getStudyRules(db),
    days: dates.map((date) => ({ date, minutes: minutes.find((day) => day.date === date)?.minutes ?? 0 })),
    sessionsToday: minutes.find((day) => day.date === today)?.sessions ?? 0,
    subjects,
    badgeIds: badges.map(({ id }) => id),
  };
}
