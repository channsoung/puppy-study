import { migrate } from '@/database/migrate';
import { migrations } from '@/database/migrations';
import { getCoinBalance } from '@/database/repositories/rewards';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';
import { useProgressStore } from '@/modules/rewards/store';

import { CATALOG } from './catalog';
import { placeNew } from './layout';
import { useRoomStore } from './store';

let mockDb: Database;
jest.mock('@/modules/sound/sounds', () => ({ playSound: jest.fn() }));
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));

const room = () => useRoomStore.getState();
const starters = CATALOG.filter(({ price, theme }) => price === null && theme !== 'trophies');

async function relaunch() {
  useRoomStore.setState({ status: 'loading', owned: [], layouts: { bedroom: [], garden: [] } });
  await room().load();
}
const giveCoins = (amount: number) =>
  mockDb.runAsync(
    `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
     VALUES ('earn', ?, 'study_session', 'test', '2027-01-01', 'x')`,
    [amount],
  );

beforeEach(async () => {
  mockDb = createTestDatabase();
  await migrate(mockDb);
  await relaunch();
});

test('the room starts with the three starter items in their places', () => {
  expect([...room().owned].sort()).toEqual(starters.map(({ id }) => id).sort());
  for (const item of starters) {
    const placement = room().layouts.bedroom.find(({ itemId }) => itemId === item.id);
    expect(placement?.x).toBeCloseTo(item.x);
    expect(placement?.y).toBeCloseTo(item.y);
  }
});

test('buying takes the price once, even on a double tap', async () => {
  await giveCoins(20);
  expect(await Promise.all([room().buy('plant'), room().buy('plant')])).toEqual(['bought', 'owned']);
  expect(await getCoinBalance(mockDb)).toBe(12);
  expect(useProgressStore.getState().coins).toBe(12);
  await relaunch();
  // Newest last.
  expect(room().owned).toEqual(['shelf', 'desk', 'chair', 'plant']);
  // Bought things wait to be placed.
  expect(room().layouts.bedroom).toHaveLength(3);
});

test('the balance never goes below zero', async () => {
  await giveCoins(12);
  expect(await Promise.all([room().buy('plant'), room().buy('ball')])).toEqual(['bought', 'short']);
  expect(await getCoinBalance(mockDb)).toBe(4);
  expect(room().owned).not.toContain('ball');
});

test('a purchase that fails halfway takes no coins', async () => {
  await giveCoins(20);
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  await mockDb.execAsync(
    "CREATE TRIGGER fail BEFORE INSERT ON reward_transactions BEGIN SELECT RAISE(ABORT, 'disk full'); END",
  );
  expect(await room().buy('plant')).toBe('failed');
  await relaunch();
  expect(room().owned).not.toContain('plant');
  expect(await getCoinBalance(mockDb)).toBe(20);
  expect(await room().buy('desk')).toBe('failed');
  quiet.mockRestore();
});

test('a saved room survives closing the app, including things put away', async () => {
  const desk = { ...placeNew(CATALOG[0]!), x: 300, y: 500, flipped: true };
  expect(await room().save('bedroom', [desk])).toBe(true);
  await relaunch();
  expect(room().layouts.bedroom).toHaveLength(1);
  expect(room().layouts.bedroom[0]).toMatchObject({ itemId: 'desk', flipped: true });
  expect(room().layouts.bedroom[0]?.x).toBeCloseTo(300);
  expect(room().layouts.bedroom[0]?.y).toBeCloseTo(500);
  expect(room().owned).toHaveLength(3);
});

test('a room that cannot be saved leaves the old one', async () => {
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const lamp = placeNew(CATALOG.find(({ id }) => id === 'lamp')!);
  expect(await room().save('bedroom', [lamp])).toBe(false);
  await relaunch();
  expect(room().layouts.bedroom).toHaveLength(3);
  quiet.mockRestore();
});

test('updating a Phase 3 install keeps its coins and adds the starter room', async () => {
  mockDb = createTestDatabase();
  await migrate(mockDb, migrations.slice(0, 3));
  await giveCoins(11);
  await migrate(mockDb);
  await relaunch();
  expect(await getCoinBalance(mockDb)).toBe(11);
  expect(room().layouts.bedroom).toHaveLength(3);
});

test('an item stands in one room, and moving it takes it out of the other', async () => {
  const [desk, chair, shelf] = CATALOG.slice(0, 3).map(placeNew);
  expect(await room().save('garden', [desk!])).toBe(true);
  const check = () => {
    expect(room().layouts.garden.map(({ itemId }) => itemId)).toEqual(['desk']);
    expect(room().layouts.bedroom.map(({ itemId }) => itemId).sort()).toEqual(['chair', 'shelf']);
  };
  check();
  await relaunch();
  check();

  // Saving one room never touches what stays in the other.
  expect(await room().save('bedroom', [chair!, shelf!])).toBe(true);
  await relaunch();
  check();
  expect(await room().save('bedroom', [desk!, chair!, shelf!])).toBe(true);
  await relaunch();
  expect(room().layouts.garden).toEqual([]);
  expect(room().layouts.bedroom).toHaveLength(3);
});

test('a room that cannot be saved leaves the other room alone too', async () => {
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const [desk] = CATALOG;
  const lamp = CATALOG.find(({ id }) => id === 'lamp')!;
  expect(await room().save('garden', [placeNew(desk!), placeNew(lamp)])).toBe(false);
  await relaunch();
  expect(room().layouts.garden).toEqual([]);
  expect(room().layouts.bedroom).toHaveLength(3);
  quiet.mockRestore();
});

test('trophies cannot be bought', async () => {
  await giveCoins(500);
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(await room().buy('trophy-first-session')).toBe('failed');
  expect(await getCoinBalance(mockDb)).toBe(500);
  quiet.mockRestore();
});
