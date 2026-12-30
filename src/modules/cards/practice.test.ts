import { answer, isFirstAnswer, startPractice, type Practice } from './practice';

const cards = [1, 2, 3, 4, 5, 6].map((id) => ({ id, known: id % 2 === 0 }));
const last = () => 0.999;

test('cards still being learned come first, and none is lost by mixing', () => {
  const { queue, total } = startPractice(cards);
  expect(total).toBe(6);
  expect([...queue.slice(0, 3)].sort()).toEqual([1, 3, 5]);
  expect([...queue.slice(3)].sort()).toEqual([2, 4, 6]);
  expect(startPractice(cards, () => 0).queue).not.toEqual(startPractice(cards, last).queue);
});

test('a card that is still being learned comes back after three others', () => {
  let round = startPractice(cards, last);
  const [first] = round.queue;
  expect(isFirstAnswer(round)).toBe(true);
  round = answer(round, false);
  expect(round.queue.indexOf(first!)).toBe(3);
  expect(round.queue).toHaveLength(6);

  for (let i = 0; i < 3; i += 1) round = answer(round, true);
  expect(round.queue[0]).toBe(first);
  // Knowing it now does not mean it was known at first.
  expect(isFirstAnswer(round)).toBe(false);
  round = answer(answer(round, false), true);
  expect(round.again).toEqual([first]);
});

test('the round ends when every card was known once', () => {
  let round: Practice = startPractice([{ id: 9, known: false }]);
  round = answer(round, false);
  expect(round.queue).toEqual([9]);
  round = answer(round, true);
  expect(round.queue).toEqual([]);
  expect(isFirstAnswer(round)).toBe(false);
  expect(answer(round, true)).toEqual(round);
});
