import { getLastDays } from '@/modules/focus/session';

import { DEFAULT_RULES, getAllowedMinutes, getCoins, getLevel } from './rules';

const LENGTHS = [10, 15, 25, 30];

test.each([
  [0, 0],
  [1, 1],
  [7, 1],
  [10, 2],
  [15, 3],
  [25, 5],
  [30, 6],
])('%i minutes earn %i coins', (minutes, coins) => {
  expect(getCoins(minutes, 0, DEFAULT_RULES)).toBe(coins);
});

test('coins stop at the daily limit', () => {
  expect(getCoins(30, 17, DEFAULT_RULES)).toBe(3);
  expect(getCoins(30, 20, DEFAULT_RULES)).toBe(0);
  // The limit may have been lowered after coins were earned.
  expect(getCoins(30, 40, DEFAULT_RULES)).toBe(0);
});

test('extra points carry over, across several levels at once', () => {
  expect(getLevel(0)).toEqual({ level: 1, points: 0 });
  expect(getLevel(99)).toEqual({ level: 1, points: 99 });
  expect(getLevel(100)).toEqual({ level: 2, points: 0 });
  expect(getLevel(345)).toEqual({ level: 4, points: 45 });
});

test('session lengths stop at the daily limit', () => {
  expect(getAllowedMinutes(25, LENGTHS, 35, DEFAULT_RULES)).toBe(25);
  expect(getAllowedMinutes(30, LENGTHS, 35, DEFAULT_RULES)).toBe(25);
  expect(getAllowedMinutes(25, LENGTHS, 50, DEFAULT_RULES)).toBe(10);
  expect(getAllowedMinutes(10, LENGTHS, 51, DEFAULT_RULES)).toBeNull();
});

test('the last seven days cross months and years', () => {
  expect(getLastDays(new Date(2027, 0, 3, 0, 5).getTime())).toEqual([
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ]);
});
