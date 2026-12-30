import type { StudyRules } from '@/modules/rewards/rules';

interface RuleControl {
  key: keyof StudyRules;
  label: string;
  help: string;
  unit: string;
  step: number;
  min: number;
  max: number;
}

/** From section 9 of the master brief. The database checks the same ranges. */
export const RULE_CONTROLS: readonly RuleControl[] = [
  {
    key: 'dailyLimitMinutes',
    label: 'Daily study limit',
    help: 'Longer sessions switch off near the limit.',
    unit: ' min',
    step: 15,
    min: 15,
    max: 180,
  },
  {
    key: 'dailyGoalMinutes',
    label: 'Daily goal',
    help: 'Shown as paw prints on Progress. Never above the limit.',
    unit: ' min',
    step: 5,
    min: 10,
    max: 90,
  },
  {
    key: 'dailyCoinLimit',
    label: 'Daily coin limit',
    help: 'The most coins one day can earn.',
    unit: '',
    step: 5,
    min: 5,
    max: 60,
  },
  {
    key: 'coinsPerTenMinutes',
    label: 'Coins per 10 minutes',
    help: 'Finishing early still earns coins.',
    unit: '',
    step: 1,
    min: 1,
    max: 5,
  },
];

/** Returns the new rules, or null when the value cannot go further. */
export function stepRule(
  rules: StudyRules,
  { key, step, min, max }: RuleControl,
  direction: 1 | -1,
): StudyRules | null {
  const value = rules[key] + step * direction;
  if (value < min || value > max) return null;
  if (key === 'dailyGoalMinutes' && value > rules.dailyLimitMinutes) return null;
  const next = { ...rules, [key]: value };
  // A lower limit brings the goal down with it.
  return { ...next, dailyGoalMinutes: Math.min(next.dailyGoalMinutes, next.dailyLimitMinutes) };
}

/** For study time without the timer. */
export const ADDED_MINUTES = { min: 5, max: 120 };

/** The next multiple of five in that direction, kept between the two ends. */
export function stepMinutes(minutes: number, direction: 1 | -1, min: number, max: number): number {
  const next = direction === 1 ? Math.floor(minutes / 5) * 5 + 5 : Math.ceil(minutes / 5) * 5 - 5;
  return Math.min(max, Math.max(min, next));
}
