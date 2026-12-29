import { isExpired, mergeTask, sameTask, type SyncTask } from '@/modules/sync/tasks';

import type { Database } from '../types';

export const MAX_TASK_LENGTH = 48;

export interface Task {
  id: number;
  title: string;
  subjectId: string;
  done: boolean;
}

/** Things still to do come first, in order. */
export async function getTasks(db: Database): Promise<Task[]> {
  const rows = await db.getAllAsync<{ id: number; title: string; subjectId: string; completed_at: string | null }>(
    `SELECT id, title, subject_id AS subjectId, completed_at FROM tasks WHERE removed = 0
     ORDER BY completed_at IS NOT NULL, position, id DESC`,
    [],
  );
  return rows.map(({ id, title, subjectId, completed_at }) => ({ id, title, subjectId, done: completed_at !== null }));
}

/** New tasks go to the top. */
export async function addTask(db: Database, title: string, subjectId: string, now: number): Promise<void> {
  await db.runAsync(
    `INSERT INTO tasks (title, subject_id, created_at, sync_id, position, edited_at, done_edited_at)
     SELECT ?, ?, ?, lower(hex(randomblob(16))), COALESCE(MIN(position), 0) - 1, ?, ? FROM tasks`,
    [title, subjectId, new Date(now).toISOString(), now, now],
  );
}

export async function setTaskDone(db: Database, id: number, done: boolean, now: number): Promise<void> {
  await db.runAsync('UPDATE tasks SET completed_at = ?, done_edited_at = MAX(?, done_edited_at + 1) WHERE id = ?', [
    done ? new Date(now).toISOString() : null,
    now,
    id,
  ]);
}

/** Only finished tasks can be cleared. */
export async function clearTask(db: Database, id: number, now: number): Promise<void> {
  await db.runAsync(
    `UPDATE tasks SET removed = 1, edited_at = MAX(?, edited_at + 1)
     WHERE id = ? AND completed_at IS NOT NULL AND removed = 0`,
    [now, id],
  );
}

async function getSyncTasks(db: Database): Promise<SyncTask[]> {
  const rows = await db.getAllAsync<Omit<SyncTask, 'removed'> & { removed: number }>(
    `SELECT sync_id AS id, title, subject_id AS subjectId, position, removed, edited_at AS editedAt,
            completed_at AS doneAt, done_edited_at AS doneEditedAt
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
        `INSERT INTO tasks (sync_id, title, subject_id, position, removed, edited_at, completed_at, done_edited_at, created_at)
         VALUES (?, ?, COALESCE((SELECT id FROM study_subjects WHERE id = ?), 'other'), ?, ?, ?, ?, ?, ?)
         ON CONFLICT (sync_id) DO UPDATE SET
           title = excluded.title, subject_id = excluded.subject_id, position = excluded.position,
           removed = excluded.removed, edited_at = excluded.edited_at, completed_at = excluded.completed_at,
           done_edited_at = excluded.done_edited_at`,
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
