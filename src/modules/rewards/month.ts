import { addDays, fromLocalDate } from '@/modules/activities/when';

const NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** A month is written as YYYY-MM. */
export const toMonth = (date: string) => date.slice(0, 7);

export const getMonthName = (month: string) => `${NAMES[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;

export const moveMonth = (month: string, by: 1 | -1) =>
  toMonth(by === 1 ? addDays(`${month}-28`, 7) : addDays(`${month}-01`, -1));

/** Whole weeks from Sunday. Places before the first day and after the last are null. */
export function getWeeks(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const days: (string | null)[] = Array.from({ length: fromLocalDate(first).getDay() }, () => null);
  for (let day = first; toMonth(day) === month; day = addDays(day, 1)) days.push(day);
  while (days.length % 7 !== 0) days.push(null);
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}
