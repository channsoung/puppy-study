/**
 * The room is one fixed drawing. Every device shows a window onto it, so furniture keeps the same
 * place in the room on any screen.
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
  /** Room units between which furniture stands on this screen. */
  safe: { from: number; to: number };
}

/** A small picture of the room: all of it, or a close-up of Coco. */
export type Preview = 'room' | 'close';
const PREVIEWS = {
  room: { width: 794, height: 600, centerY: 440 },
  close: { width: 430, height: 430, centerY: 530 },
} as const;

/** Chooses the part of the room to show for a screen size, or for a preview of any size. */
export function getRoomView(width: number, height: number, preview?: Preview): RoomView {
  const portrait = preview !== undefined || height > width;
  const visibleWidth = portrait ? 794 : ROOM.width;
  const wanted = preview
    ? Math.min(width / PREVIEWS[preview].width, height / PREVIEWS[preview].height)
    : width / visibleWidth;
  // Never zoom out past the ends of the drawing.
  const scale = Math.max(wanted, width / ROOM.width, height / ROOM.height);

  const w = width / scale;
  const h = height / scale;
  const x = portrait ? COCO.centerX - w / 2 : (ROOM.width - w) / 2;
  // Portrait centers a little above Coco. Landscape shows the design height, and keeps the floor
  // in view when the window is short.
  const centerY = preview ? PREVIEWS[preview].centerY : 388;
  const y = portrait ? centerY - h / 2 : h >= 834 ? (834 - h) / 2 : 834 - h;

  const lowest = ROOM.top + ROOM.height - h;
  const left = Math.min(Math.max(x, 0), ROOM.width - w);
  return {
    scale,
    x: left,
    y: Math.min(Math.max(y, ROOM.top), lowest),
    // An upright iPhone shows less of the room than an upright iPad.
    safe:
      portrait && preview !== 'close'
        ? { from: Math.max(SAFE.portrait.from, left + 8), to: Math.min(SAFE.portrait.to, left + w - 8) }
        : portrait
          ? SAFE.portrait
          : SAFE.landscape,
  };
}

/**
 * Positions are saved for landscape. Portrait shows less of the room, so furniture moves inward in
 * proportion instead of being cut off.
 */
export function getItemX(x: number, itemWidth: number, { safe: to }: RoomView): number {
  const from = SAFE.landscape;
  if (to === from) return x;
  const share = (x - from.from) / (from.to - itemWidth - from.from);
  return to.from + Math.min(Math.max(share, 0), 1) * (to.to - itemWidth - to.from);
}

/** The opposite of getItemX: where an item dropped on this screen is saved. */
export function getSavedX(x: number, itemWidth: number, { safe: from }: RoomView): number {
  const to = SAFE.landscape;
  if (to === from) return x;
  const share = (x - from.from) / (from.to - itemWidth - from.from);
  return to.from + Math.min(Math.max(share, 0), 1) * (to.to - itemWidth - to.from);
}
