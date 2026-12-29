import { getRandomBytes } from 'expo-crypto';

/** A task as devices share it. */
export interface SyncTask {
  id: string;
  title: string;
  subjectId: string;
  /** Lowest first. */
  position: number;
  removed: boolean;
  /** When the words, subject, place, or removal last changed. */
  editedAt: number;
  doneAt: string | null;
  /** When it was last ticked or unticked. Kept apart, so a parent's edit never undoes a tick. */
  doneEditedAt: number;
}

/** Long enough for every device to hear that a task was removed. */
export const KEEP_REMOVED_MS = 60 * 24 * 60 * 60 * 1000;

/** Always later than the last change, even if this device's clock is slow. */
export const stampAfter = (last: number, now: number) => Math.max(now, last + 1);

const content = ({ title, subjectId, position, removed, editedAt }: SyncTask) => ({
  title,
  subjectId,
  position,
  removed,
  editedAt,
});
const ticks = ({ doneAt, doneEditedAt }: SyncTask) => ({ doneAt, doneEditedAt });

/** The newest wins. Both devices must choose the same one, so equal times fall back to the text. */
function newest<T>(a: T, b: T, timeA: number, timeB: number): T {
  if (timeA !== timeB) return timeA > timeB ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

export const mergeTask = (a: SyncTask, b: SyncTask): SyncTask => ({
  id: a.id,
  ...newest(content(a), content(b), a.editedAt, b.editedAt),
  ...newest(ticks(a), ticks(b), a.doneEditedAt, b.doneEditedAt),
});

export const sameTask = (a: SyncTask, b: SyncTask) =>
  JSON.stringify([content(a), ticks(a)]) === JSON.stringify([content(b), ticks(b)]);

export const isExpired = (task: SyncTask, now: number) => task.removed && task.editedAt < now - KEEP_REMOVED_MS;

/** Things still to do come first, in the chosen order. */
export const inListOrder = (tasks: readonly SyncTask[]) =>
  tasks
    .filter(({ removed }) => !removed)
    .sort((a, b) => Number(a.doneAt !== null) - Number(b.doneAt !== null) || a.position - b.position);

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
    Number.isSafeInteger(task.doneEditedAt);
  return valid ? { ...(task as unknown as SyncTask), id } : null;
}

/** A new task, at the top of the list. */
export function makeTask(title: string, subjectId: string, others: readonly SyncTask[], now: number): SyncTask {
  return {
    id: [...getRandomBytes(16)].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    title,
    subjectId,
    position: Math.min(0, ...others.map(({ position }) => position)) - 1,
    removed: false,
    editedAt: now,
    doneAt: null,
    doneEditedAt: now,
  };
}
