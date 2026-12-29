import { OUTFITS } from '@/modules/companion/coco/outfits';
import { DEFAULT_LOOK } from '@/modules/look/store';
import { BANDANAS, COATS, FLOORS, WALLS, WEARABLES } from '@/modules/look/options';
import { CATALOG, findItem } from '@/modules/room/catalog';

import { findPrice, GIFTS, isInUse, SHOP_TABS, tryOn } from './shop';

jest.mock('@/database/client', () => ({ getDatabase: jest.fn() }));

const shown = SHOP_TABS.flatMap(({ items }) => items);

test('everything is in Collection once, with its own ID', () => {
  expect(shown).toHaveLength(CATALOG.length + WEARABLES.length + WALLS.length + FLOORS.length + COATS.length + BANDANAS.length);
  expect(new Set(shown.map(({ id }) => id)).size).toBe(shown.length);
});

test('everything Coco can wear has a drawing', () => {
  for (const { id } of WEARABLES) expect(OUTFITS[id]).toBeDefined();
});

test('prices are whole coins, and free things cannot be bought', () => {
  for (const { id, price } of shown) {
    if (price !== null) expect(Number.isInteger(price) && price > 0).toBe(true);
    expect(findPrice(id)).toBe(price);
  }
  expect(findPrice('gone')).toBeNull();
});

test('gifts are real things that are not given to everyone', () => {
  for (const id of GIFTS) expect(findItem(id)?.price).toBeGreaterThan(0);
});

test('trying something on changes only its own part, and shows it is in use', () => {
  const find = (id: string) => shown.find((item) => item.id === id)!;
  const scarf = tryOn(DEFAULT_LOOK, find('neck-scarf'));
  expect(scarf).toEqual({ ...DEFAULT_LOOK, neck: 'neck-scarf' });
  expect(isInUse(DEFAULT_LOOK, find('neck-scarf'))).toBe(false);
  expect(isInUse(scarf, find('neck-scarf'))).toBe(true);
  // Choosing a bandana takes the scarf off, so the bandana can be seen.
  expect(isInUse(scarf, find('bandana-blue'))).toBe(false);
  expect(tryOn(scarf, find('bandana-blue'))).toEqual(DEFAULT_LOOK);
  expect(tryOn(DEFAULT_LOOK, find('coat-gray')).coat).toBe('gray');
  expect(isInUse(DEFAULT_LOOK, find('ball'))).toBe(false);
});
