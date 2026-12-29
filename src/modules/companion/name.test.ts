import { cleanPuppyName } from './name';

test.each([
  ['Coco', 'Coco'],
  ['  Mr   Waffles ', 'Mr Waffles'],
  ['', null],
  ['    ', null],
  ['A very long puppy name', 'A very long'],
  ['🐶🐶🐶🐶🐶🐶🐶🐶🐶🐶🐶🐶🐶', '🐶'.repeat(12)],
])('%j becomes %j', (input, expected) => {
  expect(cleanPuppyName(input)).toBe(expected);
});
