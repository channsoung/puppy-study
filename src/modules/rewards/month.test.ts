import { getMonthName, getWeeks, moveMonth } from './month';

test('a month is whole weeks from Sunday', () => {
  const weeks = getWeeks('2027-01');
  expect(weeks).toHaveLength(6);
  expect(weeks[0]).toEqual([null, null, null, null, null, '2027-01-01', '2027-01-02']);
  expect(weeks[5]?.[0]).toBe('2027-01-31');
  expect(getWeeks('2026-02')).toHaveLength(4);
  expect(getWeeks('2028-02').flat().filter(Boolean)).toHaveLength(29);
});

test('moves across years', () => {
  expect(moveMonth('2026-12', 1)).toBe('2027-01');
  expect(moveMonth('2027-01', -1)).toBe('2026-12');
  expect(moveMonth('2027-01', 1)).toBe('2027-02');
  expect(getMonthName('2027-02')).toBe('February 2027');
});
