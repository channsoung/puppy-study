import { starterItems } from './catalog';
import { COCO, getItemX, getRoomView, ROOM } from './geometry';

const screens: [string, number, number][] = [
  ['iPad mini', 1133, 744],
  ['11-inch iPad Pro', 1194, 834],
  ['13-inch iPad Pro', 1376, 1032],
];
const all = screens.flatMap(([name, long, short]): [string, number, number][] => [
  [`${name} landscape`, long, short],
  [`${name} portrait`, short, long],
]);
const windows: [string, number, number][] = [
  ['short window', 1000, 420],
  ['narrow window', 380, 1000],
  ['small window', 500, 500],
];

test.each([...all, ...windows])('%s never shows past the edge of the room', (_name, width, height) => {
  const { scale, x, y } = getRoomView(width, height);
  const within = 0.001;
  expect(x).toBeGreaterThanOrEqual(-within);
  expect(y).toBeGreaterThanOrEqual(ROOM.top - within);
  expect(x + width / scale).toBeLessThanOrEqual(ROOM.width + within);
  expect(y + height / scale).toBeLessThanOrEqual(ROOM.top + ROOM.height + within);
});

test.each(all)('%s shows all of Coco and the furniture', (_name, width, height) => {
  const { scale, x, y } = getRoomView(width, height);
  const portrait = height > width;
  const things = [
    COCO,
    ...starterItems.map((item) => ({ ...item, x: getItemX(item.x, item.width, portrait) })),
  ];
  for (const thing of things) {
    expect(thing.x).toBeGreaterThanOrEqual(x);
    expect(thing.x + thing.width).toBeLessThanOrEqual(x + width / scale);
    expect(thing.y).toBeGreaterThanOrEqual(y);
    expect(thing.y + thing.height).toBeLessThanOrEqual(y + height / scale);
  }
});

test('the 11-inch landscape view matches the prototype', () => {
  expect(getRoomView(1194, 834)).toEqual({ scale: 1, x: 0, y: 0 });
});
