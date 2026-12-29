import type { CatalogItem } from './catalog';

export type RoomId = 'bedroom' | 'garden';

export interface Room {
  id: RoomId;
  name: string;
  /** What Coco and the buttons call it. */
  word: string;
  /** Opens when the child reaches this level. */
  level: number;
  /** What Coco says on arriving. */
  hello: string;
}

export const ROOMS: readonly Room[] = [
  { id: 'bedroom', name: 'Bedroom', word: 'room', level: 1, hello: 'Home, cozy home!' },
  { id: 'garden', name: 'Garden', word: 'garden', level: 5, hello: 'Smell the flowers!' },
];

export const getRoom = (id: RoomId): Room => ROOMS.find((room) => room.id === id) ?? ROOMS[0]!;

/** The garden has no walls to hang things on. */
export const fitsIn = (room: RoomId, item: CatalogItem) => room === 'bedroom' || item.zone !== 'wall';

/** Rooms that opened between two levels. */
export const getOpened = (before: number, after: number) =>
  ROOMS.filter(({ level }) => level > before && level <= after);
