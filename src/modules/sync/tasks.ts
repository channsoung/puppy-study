import { getRandomBytes } from 'expo-crypto';

import type { TaskDraft } from '@/database/repositories/tasks';
import { isLocalDate, type When } from '@/modules/activities/when';

/** A task as devices share it. */
export interface SyncTask extends When {
  id: string;
  title: string;
  subjectId: string;
  /** Lowest first. */
  position: number;
  removed: boolean;
  /** When the words, subject, day, place, or removal last changed. */
  editedAt: number;
  doneAt: string | null;
  /** When it was last ticked or unticked. Kept apart, so a parent's edit never undoes a tick. */
  doneEditedAt: number;
}

/** Long enough for every device to hear that a task was removed. */
export const KEEP_REMOVED_MS = 60 * 24 * 60 * 60 * 1000;

/** Always later than the last change, even if this device's clock is slow. */
export const stampAfter = (last: number, now: number) => Math.max(now, last + 1);

const content = ({ title, subjectId, position, removed, editedAt, dueOn, repeatDays }: SyncTask) => ({
  title,
  subjectId,
  position,
  removed,
  editedAt,
  dueOn,
  repeatDays,
});
const ticks = ({ doneAt, doneEditedAt }: SyncTask) => ({ doneAt, doneEditedAt });

const hasDay = ({ dueOn, repeatDays }: When) => dueOn !== null || repeatDays > 0;

/** The newest wins. Both devices must choose the same one, so equal times fall back to the text. */
function newest<T>(a: T, b: T, timeA: number, timeB: number): T {
  if (timeA !== timeB) return timeA > timeB ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

/** An app before version 1.6 drops the day when it ticks a task, without a newer time. So the day wins. */
const newestContent = (a: SyncTask, b: SyncTask) =>
  a.editedAt === b.editedAt && hasDay(a) !== hasDay(b)
    ? content(hasDay(a) ? a : b)
    : newest(content(a), content(b), a.editedAt, b.editedAt);

export const mergeTask = (a: SyncTask, b: SyncTask): SyncTask => ({
  id: a.id,
  ...newestContent(a, b),
  ...newest(ticks(a), ticks(b), a.doneEditedAt, b.doneEditedAt),
});

export const sameTask = (a: SyncTask, b: SyncTask) =>
  JSON.stringify([content(a), ticks(a)]) === JSON.stringify([content(b), ticks(b)]);

export const isExpired = (task: SyncTask, now: number) => task.removed && task.editedAt < now - KEEP_REMOVED_MS;

/** Checks a task that came from another device. */
export function readTask(id: string, value: unknown): SyncTask | null {
  if (typeof value !== 'object' || value === null) return null;
  const task = value as Record<string, unknown>;
  const valid =
    typeof task.title === 'string' &&
    task.title.length >= 1 &&
    task.title.length <= 48 &&
    typeof task.subjectId === 'string' &&
    Number.isFinite(task.position) &&
    typeof task.removed === 'boolean' &&
    Number.isSafeInteger(task.editedAt) &&
    (task.doneAt === null || typeof task.doneAt === 'string') &&
    Number.isSafeInteger(task.doneEditedAt) &&
    (task.dueOn == null || (typeof task.dueOn === 'string' && isLocalDate(task.dueOn))) &&
    (task.repeatDays == null || (Number.isInteger(task.repeatDays) && Number(task.repeatDays) >> 7 === 0));
  // Versions before 1.6 do not send a day.
  return valid
    ? {
        ...(task as unknown as SyncTask),
        id,
        dueOn: (task.dueOn as string | undefined) ?? null,
        repeatDays: Number(task.repeatDays ?? 0),
      }
    : null;
}

/** A new task, at the top of the list. */
export function makeTask(draft: TaskDraft, others: readonly SyncTask[], now: number): SyncTask {
  return {
    id: [...getRandomBytes(16)].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    ...draft,
    position: Math.min(0, ...others.map(({ position }) => position)) - 1,
    removed: false,
    editedAt: now,
    doneAt: null,
    doneEditedAt: now,
  };
}
