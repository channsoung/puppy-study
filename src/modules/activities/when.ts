import { toLocalDate } from '@/modules/focus/session';

/** When a task is for. Without a day or a repeat, it is for any time. */
export interface When {
  /** YYYY-MM-DD. */
  dueOn: string | null;
  /** One bit for each weekday: 1 is Sunday, up to 64 for Saturday. */
  repeatDays: number;
}
export interface Planned extends When {
  position: number;
  doneAt: string | null;
}

export const ANY_TIME: When = { dueOn: null, repeatDays: 0 };
export const EVERY_DAY = 127;
const SCHOOL_DAYS = 0b0111110;
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Noon avoids days that are 23 or 25 hours long. */
export function fromLocalDate(date: string): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}
export function addDays(date: string, count: number): string {
  const day = fromLocalDate(date);
  day.setDate(day.getDate() + count);
  return toLocalDate(day.getTime());
}
export const isLocalDate = (text: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) && toLocalDate(fromLocalDate(text).getTime()) === text;

const weekday = (date: string) => fromLocalDate(date).getDay();
const repeatsOn = (days: number, date: string) => (days & (1 << weekday(date))) !== 0;

/** A task that repeats is done only on the day it was ticked. */
export function isDone({ doneAt, repeatDays }: Pick<Planned, 'doneAt' | 'repeatDays'>, today: string): boolean {
  if (doneAt === null) return false;
  return repeatDays === 0 || toLocalDate(Date.parse(doneAt)) === today;
}

/** The next day it is for, from today on. A day that has passed is still for today. */
function getNextDay({ dueOn, repeatDays }: When, today: string): string {
  if (repeatDays === 0) return dueOn !== null && dueOn > today ? dueOn : today;
  let day = today;
  while (!repeatsOn(repeatDays, day)) day = addDays(day, 1);
  return day;
}

/** What to show today, and what waits for another day. */
export function sortTasks<T extends Planned>(tasks: readonly T[], today: string) {
  const inOrder = [...tasks].sort((a, b) => a.position - b.position);
  const open = inOrder.filter((task) => !isDone(task, today));
  return {
    open: open.filter((task) => getNextDay(task, today) === today),
    done: inOrder.filter((task) => isDone(task, today)),
    later: open
      .filter((task) => getNextDay(task, today) !== today)
      .sort((a, b) => (getNextDay(a, today) < getNextDay(b, today) ? -1 : 1)),
  };
}

/** The place between a task's new neighbors, or null at either end. "tasks" is what is on screen. */
export function getMovedPosition<Id>(
  tasks: readonly { id: Id; position: number }[],
  id: Id,
  by: 1 | -1,
): number | null {
  const from = tasks.findIndex((task) => task.id === id);
  const next = tasks[from + by];
  if (from < 0 || !next) return null;
  const beyond = tasks[from + 2 * by];
  return beyond ? (next.position + beyond.position) / 2 : next.position + by;
}

export function describeDay(date: string, today: string): string {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  if (date > today && date < addDays(today, 7)) return WEEKDAYS[weekday(date)] ?? '';
  if (date === addDays(today, -1)) return 'Yesterday';
  const day = fromLocalDate(date);
  return `${MONTHS[day.getMonth()]} ${day.getDate()}`;
}

/** Null when there is nothing to say. A day that has passed is not mentioned, so nothing feels late. */
export function describeWhen({ dueOn, repeatDays }: When, today: string): string | null {
  if (repeatDays === EVERY_DAY) return 'Every day';
  if (repeatDays === SCHOOL_DAYS) return 'School days';
  if (repeatDays > 0) {
    const days = WEEKDAYS.filter((_, index) => repeatDays & (1 << index));
    return days.length === 1 ? `Every ${days[0]}` : days.map((day) => day.slice(0, 3)).join(', ');
  }
  return dueOn === null || dueOn < today ? null : describeDay(dueOn, today);
}
