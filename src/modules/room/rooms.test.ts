import { ACHIEVEMENTS } from '@/modules/rewards/achievements';
import { isOwned, SHOP_TABS } from '@/modules/shop/shop';

import { CATALOG, findItem } from './catalog';
import { fitsIn, getOpened } from './rooms';

test('every badge has a trophy, and every trophy says how to earn it', () => {
  const trophies = SHOP_TABS.find(({ id }) => id === 'trophies')!.items;
  expect(trophies.map(({ id }) => id).sort()).toEqual(ACHIEVEMENTS.map(({ id }) => `trophy-${id}`).sort());
  for (const trophy of trophies) {
    expect(trophy.earn).toBeTruthy();
    expect(isOwned(trophy, [])).toBe(false);
    expect(isOwned(trophy, [trophy.id])).toBe(true);
  }
});

test('the garden opens once, at level 5', () => {
  const opened = (before: number, after: number) => getOpened(before, after).map(({ id }) => id);
  expect(opened(3, 4)).toEqual([]);
  expect(opened(4, 5)).toEqual(['garden']);
  expect(opened(3, 6)).toEqual(['garden']);
  expect(opened(5, 6)).toEqual([]);
  // No new level.
  expect(opened(5, 0)).toEqual([]);
});

test('only wall things stay out of the garden', () => {
  expect(fitsIn('garden', findItem('picture')!)).toBe(false);
  expect(fitsIn('garden', findItem('pond')!)).toBe(true);
  expect(CATALOG.every((item) => fitsIn('bedroom', item))).toBe(true);
});
