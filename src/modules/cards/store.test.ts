import { migrate } from '@/database/migrate';
import { MAX_CARDS } from '@/database/repositories/cards';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';

import { cleanCard, cleanSet, useCardStore } from './store';

let mockDb: Database;
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));
const store = () => useCardStore.getState();
const firstCard = () => store().sets[0]!.cards[0]!;

beforeEach(async () => {
  mockDb = createTestDatabase();
  await migrate(mockDb);
  await mockDb.execAsync('PRAGMA foreign_keys = ON');
  await store().load();
});

test('sets and cards can be made, changed, and removed', async () => {
  const id = (await store().addSet({ title: '  Times   tables ', subjectId: 'math' }))!;
  const other = (await store().addSet({ title: 'Animals', subjectId: 'other' }))!;
  expect(await store().addCard(id, { front: ' 7 × 8 ', back: '56' })).toBe(true);
  await store().addCard(id, { front: '6 × 7', back: '42' });
  await store().addCard(other, { front: 'chien', back: 'dog' });
  await store().load();
  expect(store().sets).toMatchObject([
    { title: 'Animals', cards: [{ front: 'chien' }] },
    {
      title: 'Times tables',
      subjectId: 'math',
      cards: [{ front: '7 × 8', back: '56', known: false }, { front: '6 × 7' }],
    },
  ]);

  await store().editSet(other, { title: 'French', subjectId: 'reading' });
  expect(store().sets[0]).toMatchObject({ title: 'French', subjectId: 'reading' });

  // Removing one set leaves the other alone.
  expect(await store().removeSet(id)).toBe(true);
  expect(store().sets).toHaveLength(1);
  await store().removeCard(firstCard().id);
  expect(store().sets[0]?.cards).toEqual([]);
});

test('a card that changes has to be learned again', async () => {
  const id = (await store().addSet({ title: 'Words', subjectId: 'reading' }))!;
  await store().addCard(id, { front: 'big', back: 'large' });
  await store().setKnown(firstCard().id, true);
  await store().editCard(firstCard().id, { front: 'big', back: 'large' });
  expect(firstCard().known).toBe(true);
  await store().editCard(firstCard().id, { front: 'big', back: 'huge' });
  expect(firstCard()).toMatchObject({ back: 'huge', known: false });
});

test('both sides are needed, and long text is cut', async () => {
  expect(cleanSet({ title: '   ', subjectId: 'math' })).toBeNull();
  expect(cleanCard({ front: 'a', back: ' ' })).toBeNull();
  expect(cleanCard({ front: 'a'.repeat(200), back: 'b' })?.front).toHaveLength(80);
  expect(await store().addSet({ title: '', subjectId: 'math' })).toBeNull();
});

test('a full set takes no more cards', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const id = (await store().addSet({ title: 'Full', subjectId: 'math' }))!;
  for (let i = 0; i < MAX_CARDS; i += 1) await store().addCard(id, { front: String(i), back: 'x' });
  expect(await store().addCard(id, { front: 'one more', back: 'x' })).toBe(false);
  expect(store().sets[0]?.cards).toHaveLength(MAX_CARDS);
  error.mockRestore();
});
