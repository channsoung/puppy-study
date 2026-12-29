import type { SavedPlacement } from '@/database/repositories/room';

import { findItem, type CatalogItem } from './catalog';
import { COCO, ROOM, SAFE } from './geometry';

/** An item in the room. x and y are its top left corner in room units, always for landscape. */
export interface Placement {
  itemId: string;
  x: number;
  y: number;
  flipped: boolean;
}

/** Room units an item's top edge can move between. Both ends show in both orientations. */
function getHeights({ zone, height }: CatalogItem): [number, number] {
  if (zone === 'wall') return [90, 384 - height];
  if (zone === 'rug') return [560, 690];
  return [562 - height, 806 - height];
}

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

/** Keeps an item in its zone and in view. Damaged saved numbers go back to the starting place. */
export function keepInRoom(item: CatalogItem, x: number, y: number): { x: number; y: number } {
  const { from, to } = SAFE.landscape;
  const [top, bottom] = getHeights(item);
  return {
    x: clamp(Number.isFinite(x) ? x : item.x, from, to - item.width),
    y: clamp(Number.isFinite(y) ? y : item.y, top, bottom),
  };
}

export const placeNew = (item: CatalogItem): Placement => ({
  itemId: item.id,
  flipped: false,
  ...keepInRoom(item, item.x, item.y),
});

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** 1 when the smaller one is covered completely, so a big item never hides a small one to save space. */
const getOverlap = (a: Box, b: Box) =>
  (Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))) /
  Math.min(a.width * a.height, b.width * b.height);

/** Puts a new item in its usual place, or in the emptiest spot beside it if something is there. */
export function placeInRoom(item: CatalogItem, placements: readonly Placement[]): Placement {
  const usual = placeNew(item);
  const taken: Box[] = placements.flatMap(({ itemId, x, y }) => {
    const other = findItem(itemId);
    return other && other.zone === item.zone ? [{ x, y, width: other.width, height: other.height }] : [];
  });
  if (item.zone === 'floor') taken.push(COCO);

  let best = usual;
  let least = Infinity;
  const spots = [
    usual,
    ...[0, 70, 140, -70].flatMap((down) =>
      Array.from({ length: 21 }, (_, step) => ({
        ...usual,
        ...keepInRoom(item, SAFE.landscape.from + step * 50, usual.y + down),
      })),
    ),
  ];
  for (const spot of spots) {
    const box = { x: spot.x, y: spot.y, width: item.width, height: item.height };
    const covered = taken.reduce((sum, other) => sum + getOverlap(box, other), 0);
    if (covered < least) {
      best = spot;
      least = covered;
    }
  }
  return best;
}

/** Drawing order. Rugs and pictures are behind, then whatever stands lowest is nearest. */
export function getDepth(item: CatalogItem, y: number): number {
  return item.zone === 'floor' ? Math.round(y + item.height) : 1;
}
export const COCO_DEPTH = COCO.y + COCO.height;

/** Items this version does not know are left out instead of breaking the room. */
export function fromSaved(saved: readonly SavedPlacement[]): Placement[] {
  return saved.flatMap(({ itemId, x, y, flipped }) => {
    const item = findItem(itemId);
    return item ? [{ itemId, flipped, ...keepInRoom(item, x * ROOM.width, y * ROOM.height + ROOM.top) }] : [];
  });
}

export function toSaved(placements: readonly Placement[]): SavedPlacement[] {
  return placements.map(({ itemId, x, y, flipped }) => ({
    itemId,
    flipped,
    x: x / ROOM.width,
    y: (y - ROOM.top) / ROOM.height,
  }));
}
