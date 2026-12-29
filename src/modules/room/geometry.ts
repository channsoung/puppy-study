/**
 * The room is one fixed drawing. Every device shows a window onto it, so furniture keeps the same
 * place in the room on any iPad.
 */
export const ROOM = { width: 1194, height: 1400, top: -200 } as const;

/** Where Coco sits, in room units. */
export const COCO = { x: 507, y: 412, width: 267, height: 300, centerX: 640 } as const;

/** Room units between which furniture can stand without being hidden. */
export const SAFE = {
  landscape: { from: 158, to: 1184 },
  portrait: { from: 246, to: 1034 },
} as const;

export interface RoomView {
  scale: number;
  /** Room units at the left and top edges of the screen. */
  x: number;
  y: number;
}

/** Chooses the part of the room to show for a screen size. */
export function getRoomView(width: number, height: number): RoomView {
  const portrait = height > width;
  const visibleWidth = portrait ? 794 : ROOM.width;
  // Never zoom out past the ends of the drawing.
  const scale = Math.max(width / visibleWidth, height / ROOM.height);

  const w = width / scale;
  const h = height / scale;
  const x = portrait ? COCO.centerX - w / 2 : (ROOM.width - w) / 2;
  // Portrait centers a little above Coco. Landscape shows the design height, and keeps the floor
  // in view when the window is short.
  const y = portrait ? 388 - h / 2 : h >= 834 ? (834 - h) / 2 : 834 - h;

  const lowest = ROOM.top + ROOM.height - h;
  return { scale, x: Math.min(Math.max(x, 0), ROOM.width - w), y: Math.min(Math.max(y, ROOM.top), lowest) };
}

/**
 * Positions are saved for landscape. Portrait shows less of the room, so furniture moves inward in
 * proportion instead of being cut off.
 */
export function getItemX(x: number, itemWidth: number, portrait: boolean): number {
  if (!portrait) return x;
  const { landscape: from, portrait: to } = SAFE;
  const share = (x - from.from) / (from.to - itemWidth - from.from);
  return to.from + Math.min(Math.max(share, 0), 1) * (to.to - itemWidth - to.from);
}

/** The opposite of getItemX: where an item dropped on this screen is saved. */
export function getSavedX(x: number, itemWidth: number, portrait: boolean): number {
  if (!portrait) return x;
  const { landscape: to, portrait: from } = SAFE;
  const share = (x - from.from) / (from.to - itemWidth - from.from);
  return to.from + Math.min(Math.max(share, 0), 1) * (to.to - itemWidth - to.from);
}
