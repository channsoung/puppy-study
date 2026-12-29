/** Reward rules from section 9 of the master brief. */

export interface StudyRules {
  dailyLimitMinutes: number;
  dailyGoalMinutes: number;
  dailyCoinLimit: number;
  coinsPerTenMinutes: number;
}

export const DEFAULT_RULES: StudyRules = {
  dailyLimitMinutes: 60,
  dailyGoalMinutes: 30,
  dailyCoinLimit: 20,
  coinsPerTenMinutes: 2,
};

export const POINTS_PER_LEVEL = 100;

/** At least one coin for any counted session, but never more than the day has left. */
export function getCoins(minutes: number, coinsEarnedThatDay: number, rules: StudyRules): number {
  if (minutes < 1) return 0;
  const earned = Math.max(1, Math.round((minutes / 10) * rules.coinsPerTenMinutes));
  return Math.min(earned, Math.max(0, rules.dailyCoinLimit - coinsEarnedThatDay));
}

/** One point per minute. Extra points carry over to the next level. */
export function getLevel(totalPoints: number): { level: number; points: number } {
  return { level: Math.floor(totalPoints / POINTS_PER_LEVEL) + 1, points: totalPoints % POINTS_PER_LEVEL };
}

export function fitsToday(minutes: number, minutesToday: number, rules: StudyRules): boolean {
  return minutesToday + minutes <= rules.dailyLimitMinutes;
}

/** Keeps the child's choice if it fits, else offers the longest length that does. */
export function getAllowedMinutes(
  choice: number,
  lengths: readonly number[],
  minutesToday: number,
  rules: StudyRules,
): number | null {
  if (fitsToday(choice, minutesToday, rules)) return choice;
  const fitting = lengths.filter((length) => fitsToday(length, minutesToday, rules));
  return fitting.length ? Math.max(...fitting) : null;
}
