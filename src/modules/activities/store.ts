import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import {
  addTask,
  editTask,
  getTasks,
  MAX_TASK_LENGTH,
  placeTask,
  removeTask,
  setTaskDone,
  type Task,
  type TaskDraft,
} from '@/database/repositories/tasks';
import type { Database } from '@/database/types';

interface TaskState {
  status: 'loading' | 'ready' | 'error';
  tasks: Task[];
  load: () => Promise<void>;
  /** These return false when the change could not be saved. */
  add: (draft: TaskDraft) => Promise<boolean>;
  edit: (id: number, draft: TaskDraft) => Promise<boolean>;
  place: (id: number, position: number) => Promise<boolean>;
  setDone: (id: number, done: boolean) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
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
    add: async (draft) => {
      const title = cleanTaskTitle(draft.title);
      return title !== null && change((db) => addTask(db, { ...draft, title }, Date.now()));
    },
    edit: async (id, draft) => {
      const title = cleanTaskTitle(draft.title);
      return title !== null && change((db) => editTask(db, id, { ...draft, title }, Date.now()));
    },
    place: (id, position) => change((db) => placeTask(db, id, position, Date.now())),
    setDone: (id, done) => change((db) => setTaskDone(db, id, done, Date.now())),
    remove: (id) => change((db) => removeTask(db, id, Date.now())),
  };
});
