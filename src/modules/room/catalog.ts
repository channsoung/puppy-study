import type { ComponentType } from 'react';

import { Ball } from './art/Ball';
import { Bookshelf } from './art/Bookshelf';
import { Chair } from './art/Chair';
import { CloudRug } from './art/CloudRug';
import { Desk } from './art/Desk';
import { MoonLamp } from './art/MoonLamp';
import { Plant } from './art/Plant';
import { PuppyBed } from './art/PuppyBed';
import { StarPicture } from './art/StarPicture';

/** Floor items stand on the floor, wall items hang, and rugs lie flat behind everything else. */
export type Zone = 'floor' | 'wall' | 'rug';

export interface CatalogItem {
  /** Saved with the child's things. Never change or reuse one. */
  id: string;
  name: string;
  type: 'furniture' | 'decoration';
  zone: Zone;
  /** Coins. Null for things every child starts with. */
  price: number | null;
  /** Size in room units. */
  width: number;
  height: number;
  /** First place in the room, in room units, in landscape. */
  x: number;
  y: number;
  /** What Coco says when the item is tapped. */
  line: string;
  Art: ComponentType;
}

/** To add an item, add its drawing and one entry here. */
export const CATALOG: readonly CatalogItem[] = [
  { id: 'desk', name: 'Little Desk', type: 'furniture', zone: 'floor', price: null, width: 280, height: 230, x: 872, y: 400, line: 'My desk! It has room for all your books.', Art: Desk },
  { id: 'chair', name: 'Cozy Chair', type: 'furniture', zone: 'floor', price: null, width: 133, height: 180, x: 850, y: 500, line: 'This is the softest chair.', Art: Chair },
  { id: 'shelf', name: 'Bookshelf', type: 'furniture', zone: 'floor', price: null, width: 200, height: 300, x: 190, y: 292, line: 'So many stories! Which one is next?', Art: Bookshelf },
  { id: 'plant', name: 'Little Plant', type: 'decoration', zone: 'floor', price: 8, width: 117, height: 171, x: 396, y: 428, line: 'Hello, little plant.', Art: Plant },
  { id: 'rug', name: 'Cloud Rug', type: 'decoration', zone: 'rug', price: 12, width: 460, height: 130, x: 410, y: 636, line: 'It feels like sitting on a cloud.', Art: CloudRug },
  { id: 'ball', name: 'Bouncy Ball', type: 'decoration', zone: 'floor', price: 5, width: 62, height: 62, x: 812, y: 704, line: 'Ball! After we study?', Art: Ball },
  { id: 'picture', name: 'Star Picture', type: 'decoration', zone: 'wall', price: 10, width: 142, height: 123, x: 930, y: 180, line: 'That star is for you.', Art: StarPicture },
  { id: 'bed', name: 'Puppy Bed', type: 'furniture', zone: 'floor', price: 25, width: 228, height: 142, x: 226, y: 620, line: 'My bed. I nap here after we read.', Art: PuppyBed },
  { id: 'lamp', name: 'Moon Lamp', type: 'furniture', zone: 'floor', price: 18, width: 120, height: 260, x: 400, y: 330, line: 'It glows like the moon.', Art: MoonLamp },
];

export const findItem = (id: string) => CATALOG.find((item) => item.id === id);
