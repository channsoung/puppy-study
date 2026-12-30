import { migrate } from '@/database/migrate';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';

import { cleanTaskTitle, useTaskStore } from './store';
import { ANY_TIME, getMovedPosition } from './when';

let mockDb: Database;
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));

const store = () => useTaskStore.getState();
const titles = () => store().tasks.map(({ title }) => title);

beforeEach(async () => {
  mockDb = createTestDatabase();
  await migrate(mockDb);
  await store().load();
});

test('adds, finishes, reopens, and clears tasks', async () => {
  await store().add({ title: '  Read   two chapters ', subjectId: 'reading', ...ANY_TIME });
  await store().add({ title: 'Times tables', subjectId: 'math', ...ANY_TIME });
  expect(titles()).toEqual(['Times tables', 'Read two chapters']);

  const { id } = store().tasks[0]!;
  await store().setDone(id, true);
  await store().load();
  expect(store().tasks[0]).toMatchObject({ title: 'Times tables', subjectId: 'math', doneAt: expect.any(String) });
  await store().setDone(id, false);
  expect(store().tasks[0]?.doneAt).toBeNull();

  await store().remove(id);
  expect(titles()).toEqual(['Read two chapters']);
});

test('blank tasks are ignored and long ones are shortened', async () => {
  expect(await store().add({ title: '   ', subjectId: 'reading', ...ANY_TIME })).toBe(false);
  expect(cleanTaskTitle('a'.repeat(80))).toHaveLength(48);
});

test('a task can be changed and moved', async () => {
  for (const title of ['C', 'B', 'A']) await store().add({ title, subjectId: 'math', ...ANY_TIME });
  const { id } = store().tasks[2]!;
  await store().edit(id, { title: ' Sing  a song ', subjectId: 'other', dueOn: null, repeatDays: 2 });
  expect(store().tasks[2]).toMatchObject({ title: 'Sing a song', subjectId: 'other', dueOn: null, repeatDays: 2 });

  await store().place(id, getMovedPosition(store().tasks, id, -1)!);
  expect(titles()).toEqual(['A', 'Sing a song', 'B']);
});
