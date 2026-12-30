import {
  addDays,
  ANY_TIME,
  describeWhen,
  EVERY_DAY,
  getMovedPosition,
  isDone,
  isLocalDate,
  sortTasks,
  type Planned,
} from './when';

// A Sunday.
const TODAY = '2027-01-10';
const at = (date: string, hour = 16) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`).toISOString();
let place = 0;
const task = (name: string, values: Partial<Planned> = {}) => ({
  name,
  ...ANY_TIME,
  doneAt: null,
  position: (place += 1),
  ...values,
});
const names = (tasks: { name: string }[]) => tasks.map(({ name }) => name);

test('shows what is for today, and keeps the rest for its own day', () => {
  const list = [
    task('any time'),
    task('today', { dueOn: TODAY }),
    task('missed', { dueOn: '2027-01-07' }),
    task('Friday', { dueOn: '2027-01-15' }),
    task('tomorrow', { dueOn: '2027-01-11' }),
    task('every day', { repeatDays: EVERY_DAY }),
    task('Tuesdays', { repeatDays: 0b100 }),
    task('finished', { doneAt: at('2027-01-08') }),
  ];
  const { open, done, later } = sortTasks(list, TODAY);
  expect(names(open)).toEqual(['any time', 'today', 'missed', 'every day']);
  expect(names(done)).toEqual(['finished']);
  // The soonest first.
  expect(names(later)).toEqual(['tomorrow', 'Tuesdays', 'Friday']);
});

test('a task that repeats comes back the next day, and missed days leave nothing behind', () => {
  const daily = task('read', { repeatDays: EVERY_DAY, doneAt: at(TODAY, 23) });
  expect(isDone(daily, TODAY)).toBe(true);
  expect(isDone(daily, addDays(TODAY, 1))).toBe(false);
  expect(names(sortTasks([daily], addDays(TODAY, 9)).open)).toEqual(['read']);

  const mondays = task('swim', { repeatDays: 0b10, doneAt: at('2027-01-04') });
  expect(names(sortTasks([mondays], TODAY).later)).toEqual(['swim']);
  expect(names(sortTasks([mondays], '2027-01-11').open)).toEqual(['swim']);
});

test('says when a task is for, and never that it is late', () => {
  const when = (dueOn: string | null, repeatDays = 0) => describeWhen({ dueOn, repeatDays }, TODAY);
  expect(when(null)).toBeNull();
  expect(when('2027-01-09')).toBeNull();
  expect(when(TODAY)).toBe('Today');
  expect(when('2027-01-11')).toBe('Tomorrow');
  expect(when('2027-01-15')).toBe('Friday');
  expect(when('2027-01-17')).toBe('Jan 17');
  expect(when(null, EVERY_DAY)).toBe('Every day');
  expect(when(null, 0b0111110)).toBe('School days');
  expect(when(null, 0b100)).toBe('Every Tuesday');
  expect(when(null, 0b1001)).toBe('Sun, Wed');
});

test('moves between the neighbors that are on screen', () => {
  const list = [1, 2, 5].map((position) => ({ id: position, position }));
  expect(getMovedPosition(list, 5, -1)).toBe(1.5);
  expect(getMovedPosition(list, 2, -1)).toBe(0);
  expect(getMovedPosition(list, 1, 1)).toBe(3.5);
  expect(getMovedPosition(list, 5, 1)).toBeNull();
  expect(getMovedPosition(list, 1, -1)).toBeNull();
});

test('knows a real date', () => {
  expect(isLocalDate('2028-02-29')).toBe(true);
  expect(isLocalDate('2027-02-29')).toBe(false);
  expect(isLocalDate('soon')).toBe(false);
});
