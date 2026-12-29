import type { ComponentType } from 'react';

import { Bookshelf } from './art/Bookshelf';
import { Chair } from './art/Chair';
import { Desk } from './art/Desk';

export interface CatalogItem {
  id: string;
  name: string;
  /** Size in room units. */
  width: number;
  height: number;
  /** Starting place in room units, in landscape. */
  x: number;
  y: number;
  /** What Coco says when the item is tapped. */
  line: string;
  Art: ComponentType;
}

/** Furniture every child starts with. Phase 4 adds the items that can be bought. */
export const starterItems: readonly CatalogItem[] = [
  { id: 'shelf', name: 'Bookshelf', width: 200, height: 300, x: 190, y: 292, line: 'So many stories! Which one is next?', Art: Bookshelf },
  { id: 'desk', name: 'Little Desk', width: 280, height: 230, x: 872, y: 400, line: 'My desk! It has room for all your books.', Art: Desk },
  { id: 'chair', name: 'Cozy Chair', width: 133, height: 180, x: 850, y: 500, line: 'This is the softest chair.', Art: Chair },
];
