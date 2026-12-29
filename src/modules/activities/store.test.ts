import { migrate } from '@/database/migrate';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';

import { cleanTaskTitle, useTaskStore } from './store';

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
  await store().add('  Read   two chapters ', 'reading');
  await store().add('Times tables', 'math');
  expect(titles()).toEqual(['Times tables', 'Read two chapters']);

  const { id } = store().tasks[0]!;
  await store().setDone(id, true);
  // Finished tasks move below the ones still to do.
  expect(titles()).toEqual(['Read two chapters', 'Times tables']);
  await store().load();
  expect(store().tasks[1]).toMatchObject({ title: 'Times tables', subjectId: 'math', done: true });

  await store().clear(store().tasks[0]!.id);
  expect(titles()).toHaveLength(2);
  await store().clear(id);
  expect(titles()).toEqual(['Read two chapters']);
});

test('blank tasks are ignored and long ones are shortened', async () => {
  expect(await store().add('   ', 'reading')).toBe(false);
  expect(cleanTaskTitle('a'.repeat(80))).toHaveLength(48);
});
