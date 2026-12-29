import type { Database } from '../types';

export const MAX_TASK_LENGTH = 48;

export interface Task {
  id: number;
  title: string;
  subjectId: string;
  done: boolean;
}

/** Things still to do come first, then the newest. */
export async function getTasks(db: Database): Promise<Task[]> {
  const rows = await db.getAllAsync<{ id: number; title: string; subjectId: string; completed_at: string | null }>(
    `SELECT id, title, subject_id AS subjectId, completed_at FROM tasks
     ORDER BY completed_at IS NOT NULL, id DESC`,
    [],
  );
  return rows.map(({ id, title, subjectId, completed_at }) => ({ id, title, subjectId, done: completed_at !== null }));
}

export async function addTask(db: Database, title: string, subjectId: string, now: number): Promise<void> {
  await db.runAsync('INSERT INTO tasks (title, subject_id, created_at) VALUES (?, ?, ?)', [
    title,
    subjectId,
    new Date(now).toISOString(),
  ]);
}

export async function setTaskDone(db: Database, id: number, done: boolean, now: number): Promise<void> {
  await db.runAsync('UPDATE tasks SET completed_at = ? WHERE id = ?', [done ? new Date(now).toISOString() : null, id]);
}

/** Only finished tasks can be cleared. */
export async function clearTask(db: Database, id: number): Promise<void> {
  await db.runAsync('DELETE FROM tasks WHERE id = ? AND completed_at IS NOT NULL', [id]);
}
