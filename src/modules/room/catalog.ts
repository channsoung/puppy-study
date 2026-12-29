import type { ComponentType } from 'react';

import { Ball } from './art/Ball';
import { Bookshelf } from './art/Bookshelf';
import { BlanketBasket, Beanbag, FairyLights, PawClock, Teddy } from './art/cozy';
import { Chair } from './art/Chair';
import { CloudRug } from './art/CloudRug';
import { Desk } from './art/Desk';
import { ButterflyPicture, LittlePond, MushroomStool, Sunflower, WateringCan } from './art/garden';
import { MoonLamp } from './art/MoonLamp';
import { Plant } from './art/Plant';
import { PuppyBed } from './art/PuppyBed';
import { PlanetMobile, Robot, Rocket, StarRug, Telescope } from './art/space';
import { StarPicture } from './art/StarPicture';

/** Floor items stand on the floor, wall items hang, and rugs lie flat behind everything else. */
export type Zone = 'floor' | 'wall' | 'rug';

export interface CatalogItem {
  /** Saved with the child's things. Never change or reuse one. */
  id: string;
  name: string;
  /** Which Collection tab it is in. */
  theme: 'basics' | 'cozy' | 'garden' | 'space';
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
  { id: 'desk', name: 'Little Desk', theme: 'basics', zone: 'floor', price: null, width: 280, height: 230, x: 872, y: 400, line: 'My desk! It has room for all your books.', Art: Desk },
  { id: 'chair', name: 'Cozy Chair', theme: 'basics', zone: 'floor', price: null, width: 133, height: 180, x: 850, y: 500, line: 'This is the softest chair.', Art: Chair },
  { id: 'shelf', name: 'Bookshelf', theme: 'basics', zone: 'floor', price: null, width: 200, height: 300, x: 190, y: 292, line: 'So many stories! Which one is next?', Art: Bookshelf },
  { id: 'plant', name: 'Little Plant', theme: 'basics', zone: 'floor', price: 8, width: 117, height: 171, x: 396, y: 428, line: 'Hello, little plant.', Art: Plant },
  { id: 'rug', name: 'Cloud Rug', theme: 'basics', zone: 'rug', price: 12, width: 460, height: 130, x: 410, y: 636, line: 'It feels like sitting on a cloud.', Art: CloudRug },
  { id: 'ball', name: 'Bouncy Ball', theme: 'basics', zone: 'floor', price: 5, width: 62, height: 62, x: 812, y: 704, line: 'Ball! After we study?', Art: Ball },
  { id: 'picture', name: 'Star Picture', theme: 'basics', zone: 'wall', price: 10, width: 142, height: 123, x: 930, y: 180, line: 'That star is for you.', Art: StarPicture },
  { id: 'bed', name: 'Puppy Bed', theme: 'basics', zone: 'floor', price: 25, width: 228, height: 142, x: 226, y: 620, line: 'My bed. I nap here after we read.', Art: PuppyBed },
  { id: 'lamp', name: 'Moon Lamp', theme: 'basics', zone: 'floor', price: 18, width: 120, height: 260, x: 400, y: 330, line: 'It glows like the moon.', Art: MoonLamp },
  { id: 'teddy', name: 'Teddy Bear', theme: 'cozy', zone: 'floor', price: 9, width: 108, height: 126, x: 330, y: 600, line: 'Teddy gives the best hugs.', Art: Teddy },
  { id: 'lights', name: 'Fairy Lights', theme: 'cozy', zone: 'wall', price: 14, width: 320, height: 96, x: 846, y: 96, line: 'Twinkle, twinkle!', Art: FairyLights },
  { id: 'beanbag', name: 'Beanbag', theme: 'cozy', zone: 'floor', price: 20, width: 200, height: 150, x: 190, y: 600, line: 'Squishy! Come and sit.', Art: Beanbag },
  { id: 'basket', name: 'Blanket Basket', theme: 'cozy', zone: 'floor', price: 12, width: 140, height: 130, x: 1020, y: 640, line: 'So many snuggly blankets.', Art: BlanketBasket },
  { id: 'clock', name: 'Paw Clock', theme: 'cozy', zone: 'wall', price: 11, width: 110, height: 110, x: 330, y: 170, line: 'Is it story time yet?', Art: PawClock },
  { id: 'sunflower', name: 'Sunflower', theme: 'garden', zone: 'floor', price: 9, width: 114, height: 200, x: 1050, y: 420, line: 'It smiles at the sun all day.', Art: Sunflower },
  { id: 'watering-can', name: 'Watering Can', theme: 'garden', zone: 'floor', price: 7, width: 126, height: 99, x: 800, y: 680, line: 'The plants are thirsty!', Art: WateringCan },
  { id: 'butterflies', name: 'Butterfly Picture', theme: 'garden', zone: 'wall', price: 12, width: 155, height: 120, x: 200, y: 170, line: 'Two butterflies, just like us.', Art: ButterflyPicture },
  { id: 'mushroom', name: 'Mushroom Stool', theme: 'garden', zone: 'floor', price: 16, width: 130, height: 130, x: 360, y: 640, line: 'A seat from the forest!', Art: MushroomStool },
  { id: 'pond', name: 'Little Pond', theme: 'garden', zone: 'rug', price: 15, width: 360, height: 120, x: 760, y: 680, line: 'Shh. The fish is reading.', Art: LittlePond },
  { id: 'robot', name: 'Friendly Robot', theme: 'space', zone: 'floor', price: 14, width: 122, height: 160, x: 1040, y: 600, line: 'Beep boop. That means hello!', Art: Robot },
  { id: 'rocket', name: 'Rocket', theme: 'space', zone: 'floor', price: 22, width: 140, height: 240, x: 250, y: 440, line: 'Next stop, the moon!', Art: Rocket },
  { id: 'mobile', name: 'Planet Mobile', theme: 'space', zone: 'wall', price: 16, width: 144, height: 180, x: 860, y: 120, line: 'I can count three planets.', Art: PlanetMobile },
  { id: 'star-rug', name: 'Starry Rug', theme: 'space', zone: 'rug', price: 13, width: 380, height: 120, x: 450, y: 680, line: 'Now we can sit in the sky.', Art: StarRug },
  { id: 'telescope', name: 'Telescope', theme: 'space', zone: 'floor', price: 20, width: 162, height: 210, x: 1000, y: 420, line: 'I can see a tiny star!', Art: Telescope },
];

export const findItem = (id: string) => CATALOG.find((item) => item.id === id);
