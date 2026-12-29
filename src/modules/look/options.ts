/** Everything Coco and the room can look like. IDs are saved: never change or reuse one. */

export interface Coat {
  id: string;
  name: string;
  fur: string;
  shade: string;
  /** Chest, paws, and face. */
  cream: string;
  /** The spots above the eyes. */
  brow: string;
}
export const COATS: readonly [Coat, ...Coat[]] = [
  { id: 'orange', name: 'Orange', fur: '#EBA66D', shade: '#D98B50', cream: '#FFF8EC', brow: '#F9D9B8' },
  { id: 'black', name: 'Black and tan', fur: '#6B5F5C', shade: '#4F4542', cream: '#FFF3E2', brow: '#E9AE78' },
  { id: 'chocolate', name: 'Chocolate', fur: '#B07D5B', shade: '#8F6041', cream: '#FFF3E2', brow: '#DDB594' },
  { id: 'cream', name: 'Vanilla', fur: '#F3DDB8', shade: '#DDBF90', cream: '#FFFCF5', brow: '#FFF5E2' },
  { id: 'gray', name: 'Misty gray', fur: '#A9B3BC', shade: '#87939E', cream: '#FBFAF7', brow: '#D3DAE0' },
];

export interface BandanaColor {
  id: string;
  name: string;
  fill: string;
  edge: string;
}
export const BANDANAS: readonly [BandanaColor, ...BandanaColor[]] = [
  { id: 'blue', name: 'Blue', fill: '#B9D5E8', edge: '#6F8FA3' },
  { id: 'pink', name: 'Pink', fill: '#F6C3CF', edge: '#B97C8B' },
  { id: 'green', name: 'Green', fill: '#B8C9A8', edge: '#6F875F' },
  { id: 'yellow', name: 'Yellow', fill: '#F6D98B', edge: '#B08F3E' },
  { id: 'purple', name: 'Purple', fill: '#D6C7E8', edge: '#7D6690' },
  { id: 'red', name: 'Red', fill: '#E58F80', edge: '#9C5549' },
];

export interface RoomStyle {
  id: string;
  name: string;
  /** Null for the ones everybody has. */
  price: number | null;
  color: string;
}
export interface Wall extends RoomStyle {
  pattern: 'stars' | 'clouds' | 'stripes' | 'leaves' | 'night';
}
export const WALLS: readonly [Wall, ...Wall[]] = [
  { id: 'wall-blue', name: 'Sky Blue', price: null, color: '#C9DDE4', pattern: 'stars' },
  { id: 'wall-pink', name: 'Rose Pink', price: null, color: '#F3D3D0', pattern: 'stars' },
  { id: 'wall-sage', name: 'Soft Green', price: null, color: '#CFDCC4', pattern: 'stars' },
  { id: 'wall-lilac', name: 'Lilac', price: null, color: '#DCD2EA', pattern: 'stars' },
  { id: 'wall-stripes', name: 'Candy Stripes', price: 12, color: '#FBE6D8', pattern: 'stripes' },
  { id: 'wall-clouds', name: 'Cloudy Day', price: 15, color: '#BCD8E8', pattern: 'clouds' },
  { id: 'wall-leaves', name: 'Leafy Garden', price: 15, color: '#DDE6CB', pattern: 'leaves' },
  { id: 'wall-night', name: 'Night Sky', price: 20, color: '#6C7BA3', pattern: 'night' },
];

export interface Floor extends RoomStyle {
  /** The far edge is `color`. The near edge is this. */
  near: string;
  line: string;
  pattern: 'planks' | 'checks' | 'carpet' | 'meadow';
}
export const FLOORS: readonly [Floor, ...Floor[]] = [
  { id: 'floor-oak', name: 'Oak Floor', price: null, color: '#DFB587', near: '#EBC79C', line: '#CFA273', pattern: 'planks' },
  { id: 'floor-light', name: 'Light Floor', price: null, color: '#EBD7B8', near: '#F4E6CD', line: '#D9C19B', pattern: 'planks' },
  { id: 'floor-walnut', name: 'Walnut Floor', price: null, color: '#B98A66', near: '#C99C78', line: '#A17451', pattern: 'planks' },
  { id: 'floor-carpet', name: 'Fluffy Carpet', price: 12, color: '#E3C9D3', near: '#EFDCE3', line: '#D3B2BF', pattern: 'carpet' },
  { id: 'floor-checks', name: 'Checkered Tiles', price: 15, color: '#F3EADB', near: '#FBF5EA', line: '#BFD0C4', pattern: 'checks' },
  { id: 'floor-meadow', name: 'Meadow', price: 18, color: '#B5CB9B', near: '#C7D9AF', line: '#94AE79', pattern: 'meadow' },
];

export type WearSlot = 'hat' | 'glasses' | 'neck';
export interface Wearable {
  id: string;
  name: string;
  slot: WearSlot;
  price: number;
}
/** Drawings are in `companion/coco/outfits.tsx`. */
export const WEARABLES: readonly Wearable[] = [
  { id: 'hat-party', name: 'Party Hat', slot: 'hat', price: 8 },
  { id: 'hat-beanie', name: 'Cozy Beanie', slot: 'hat', price: 10 },
  { id: 'hat-flowers', name: 'Flower Crown', slot: 'hat', price: 12 },
  { id: 'hat-wizard', name: 'Wizard Hat', slot: 'hat', price: 18 },
  { id: 'glasses-round', name: 'Round Glasses', slot: 'glasses', price: 8 },
  { id: 'glasses-star', name: 'Star Glasses', slot: 'glasses', price: 10 },
  { id: 'neck-bow', name: 'Bow Tie', slot: 'neck', price: 7 },
  { id: 'neck-scarf', name: 'Warm Scarf', slot: 'neck', price: 9 },
];

/** The first choice stands in for an ID this version does not know. */
export function pick<T extends { id: string }>(options: readonly [T, ...T[]], id: string): T {
  return options.find((option) => option.id === id) ?? options[0];
}
