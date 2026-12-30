import type { Planned, When } from '@/modules/activities/when';
import { isExpired, mergeTask, sameTask, type SyncTask } from '@/modules/sync/tasks';

import type { Database } from '../types';

export const MAX_TASK_LENGTH = 48;

export interface TaskDraft extends When {
  title: string;
  subjectId: string;
}
export interface Task extends TaskDraft, Planned {
  id: number;
}

/** In the chosen order. */
export async function getTasks(db: Database): Promise<Task[]> {
  return db.getAllAsync<Task>(
    `SELECT id, title, subject_id AS subjectId, position, completed_at AS doneAt, due_on AS dueOn, repeat_days AS repeatDays
     FROM tasks WHERE removed = 0 ORDER BY position, id DESC`,
    [],
  );
}

/** New tasks go to the top. */
export async function addTask(
  db: Database,
  { title, subjectId, dueOn, repeatDays }: TaskDraft,
  now: number,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO tasks (title, subject_id, due_on, repeat_days, created_at, sync_id, position, edited_at, done_edited_at)
     SELECT ?, ?, ?, ?, ?, lower(hex(randomblob(16))), COALESCE(MIN(position), 0) - 1, ?, ? FROM tasks`,
    [title, subjectId, dueOn, repeatDays, new Date(now).toISOString(), now, now],
  );
}

export async function editTask(
  db: Database,
  id: number,
  { title, subjectId, dueOn, repeatDays }: TaskDraft,
  now: number,
): Promise<void> {
  await db.runAsync(
    `UPDATE tasks SET title = ?, subject_id = ?, due_on = ?, repeat_days = ?, edited_at = MAX(?, edited_at + 1)
     WHERE id = ? AND removed = 0`,
    [title, subjectId, dueOn, repeatDays, now, id],
  );
}

export async function placeTask(db: Database, id: number, position: number, now: number): Promise<void> {
  await db.runAsync('UPDATE tasks SET position = ?, edited_at = MAX(?, edited_at + 1) WHERE id = ? AND removed = 0', [
    position,
    now,
    id,
  ]);
}

export async function setTaskDone(db: Database, id: number, done: boolean, now: number): Promise<void> {
  await db.runAsync('UPDATE tasks SET completed_at = ?, done_edited_at = MAX(?, done_edited_at + 1) WHERE id = ?', [
    done ? new Date(now).toISOString() : null,
    now,
    id,
  ]);
}

/** Leaves a marker, so another device cannot bring it back. */
export async function removeTask(db: Database, id: number, now: number): Promise<void> {
  await db.runAsync('UPDATE tasks SET removed = 1, edited_at = MAX(?, edited_at + 1) WHERE id = ? AND removed = 0', [
    now,
    id,
  ]);
}

async function getSyncTasks(db: Database): Promise<SyncTask[]> {
  const rows = await db.getAllAsync<Omit<SyncTask, 'removed'> & { removed: number }>(
    `SELECT sync_id AS id, title, subject_id AS subjectId, position, removed, edited_at AS editedAt,
            completed_at AS doneAt, done_edited_at AS doneEditedAt, due_on AS dueOn, repeat_days AS repeatDays
     FROM tasks WHERE sync_id IS NOT NULL ORDER BY id`,
    [],
  );
  return rows.map((row) => ({ ...row, removed: row.removed === 1 }));
}

/**
 * Brings in another device's tasks, and forgets old markers. Returns the merged list, and whether
 * anything here changed.
 */
export async function mergeTasks(
  db: Database,
  remote: readonly SyncTask[],
  now: number,
): Promise<{ tasks: SyncTask[]; changed: boolean }> {
  let changed = false;
  let tasks: SyncTask[] = [];
  await db.withTransactionAsync(async () => {
    const local = new Map((await getSyncTasks(db)).map((task) => [task.id, task]));
    for (const theirs of remote) {
      const ours = local.get(theirs.id);
      const merged = ours ? mergeTask(ours, theirs) : theirs;
      if ((ours && sameTask(ours, merged)) || isExpired(merged, now)) continue;
      changed = true;
      await db.runAsync(
        `INSERT INTO tasks (sync_id, title, subject_id, position, removed, edited_at, completed_at, done_edited_at, created_at, due_on, repeat_days)
         VALUES (?, ?, COALESCE((SELECT id FROM study_subjects WHERE id = ?), 'other'), ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (sync_id) DO UPDATE SET
           title = excluded.title, subject_id = excluded.subject_id, position = excluded.position,
           removed = excluded.removed, edited_at = excluded.edited_at, completed_at = excluded.completed_at,
           done_edited_at = excluded.done_edited_at, due_on = excluded.due_on, repeat_days = excluded.repeat_days`,
        [
          merged.id,
          merged.title,
          merged.subjectId,
          merged.position,
          merged.removed ? 1 : 0,
          merged.editedAt,
          merged.doneAt,
          merged.doneEditedAt,
          new Date(merged.editedAt).toISOString(),
          merged.dueOn,
          merged.repeatDays,
        ],
      );
    }
    const all = await getSyncTasks(db);
    for (const { id } of all.filter((task) => isExpired(task, now))) {
      await db.runAsync('DELETE FROM tasks WHERE sync_id = ?', [id]);
    }
    tasks = all.filter((task) => !isExpired(task, now));
  });
  return { tasks, changed };
}
