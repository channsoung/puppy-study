import { CATALOG, findItem } from './catalog';
import { getItemX, getRoomView, getSavedX } from './geometry';
import { COCO_DEPTH, fromSaved, getDepth, keepInRoom, placeNew, toSaved } from './layout';

const corners = [-9999, 9999];
const screens: [string, number, number][] = [
  ['iPad mini', 1133, 744],
  ['11-inch', 1194, 834],
  ['13-inch', 1376, 1032],
];

test('every catalog item starts inside its zone, with its own ID', () => {
  expect(new Set(CATALOG.map(({ id }) => id)).size).toBe(CATALOG.length);
  for (const item of CATALOG) expect(placeNew(item)).toMatchObject({ x: item.x, y: item.y });
});

test.each(screens)('%s: an item dragged to any corner stays in view in both orientations', (_name, long, short) => {
  for (const [width, height] of [[long, short], [short, long]] as const) {
    const view = getRoomView(width, height);
    for (const item of CATALOG) {
      for (const cornerX of corners) {
        for (const cornerY of corners) {
          const { x, y } = keepInRoom(item, cornerX, cornerY);
          const left = getItemX(x, item.width, height > width);
          expect(left).toBeGreaterThanOrEqual(view.x);
          expect(left + item.width).toBeLessThanOrEqual(view.x + width / view.scale);
          expect(y).toBeGreaterThanOrEqual(view.y);
          expect(y + item.height).toBeLessThanOrEqual(view.y + height / view.scale);
        }
      }
    }
  }
});

test('pictures stay on the wall and furniture stays on the floor', () => {
  const picture = findItem('picture')!;
  expect(keepInRoom(picture, 600, 9999).y + picture.height).toBe(384);
  const lamp = findItem('lamp')!;
  expect(keepInRoom(lamp, 600, -9999).y + lamp.height).toBe(562);
});

test('dropping an item in portrait saves a place that comes back the same', () => {
  for (const item of CATALOG) {
    for (const x of [246, 500, 1034 - item.width]) {
      expect(getItemX(getSavedX(x, item.width, true), item.width, true)).toBeCloseTo(x);
    }
  }
});

test('saving and opening gives the same room', () => {
  const placements = CATALOG.map((item) => ({ ...placeNew(item), flipped: item.id === 'bed' }));
  fromSaved(toSaved(placements)).forEach((placement, index) => {
    const before = placements[index]!;
    expect(placement).toMatchObject({ itemId: before.itemId, flipped: before.flipped });
    expect(placement.x).toBeCloseTo(before.x);
    expect(placement.y).toBeCloseTo(before.y);
  });
});

test('damaged or unknown saved items are repaired or left out', () => {
  const result = fromSaved([
    { itemId: 'gone', x: 0.5, y: 0.5, flipped: false },
    { itemId: 'desk', x: Number.NaN, y: 1, flipped: false },
    { itemId: 'picture', x: 0, y: 0.9, flipped: true },
  ]);
  expect(result).toEqual([
    { itemId: 'desk', x: 872, y: 576, flipped: false },
    { itemId: 'picture', x: 158, y: 261, flipped: true },
  ]);
});

test('rugs and pictures are behind, and lower things are in front', () => {
  const depth = (id: string, y?: number) => getDepth(findItem(id)!, y ?? findItem(id)!.y);
  expect(depth('rug')).toBeLessThan(depth('shelf'));
  expect(depth('desk')).toBeLessThan(depth('chair'));
  expect(depth('desk')).toBeLessThan(COCO_DEPTH);
  expect(depth('ball')).toBeGreaterThan(COCO_DEPTH);
});
