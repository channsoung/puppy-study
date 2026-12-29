import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { addTask, clearTask, getTasks, MAX_TASK_LENGTH, setTaskDone, type Task } from '@/database/repositories/tasks';
import type { Database } from '@/database/types';

interface TaskState {
  status: 'loading' | 'ready' | 'error';
  tasks: Task[];
  load: () => Promise<void>;
  /** These return false when the change could not be saved. */
  add: (title: string, subjectId: string) => Promise<boolean>;
  setDone: (id: number, done: boolean) => Promise<boolean>;
  clear: (id: number) => Promise<boolean>;
}

/** Null when there is nothing to add. */
export function cleanTaskTitle(text: string): string | null {
  return text.replace(/\s+/g, ' ').trim().slice(0, MAX_TASK_LENGTH).trim() || null;
}

export const useTaskStore = create<TaskState>((set) => {
  const change = (update: (db: Database) => Promise<void>) =>
    inOrder(async () => {
      try {
        const db = await getDatabase();
        await update(db);
        set({ tasks: await getTasks(db) });
        return true;
      } catch (error) {
        console.error('Could not save the task', error);
        return false;
      }
    });

  return {
    status: 'loading',
    tasks: [],
    load: async () => {
      const loaded = await change(async () => undefined);
      set({ status: loaded ? 'ready' : 'error' });
    },
    add: async (title, subjectId) => {
      const clean = cleanTaskTitle(title);
      return clean !== null && change((db) => addTask(db, clean, subjectId, Date.now()));
    },
    setDone: (id, done) => change((db) => setTaskDone(db, id, done, Date.now())),
    clear: (id) => change((db) => clearTask(db, id, Date.now())),
  };
});
