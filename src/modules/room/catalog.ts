import type { ComponentType } from 'react';

import { BakerySign, CakeStand, CookieJar, CupcakeStool, LittleOven } from './art/bakery';
import { Ball, BallShadow } from './art/Ball';
import { Bookshelf } from './art/Bookshelf';
import { BlanketBasket, Beanbag, FairyLights, PawClock, Teddy } from './art/cozy';
import { Chair } from './art/Chair';
import { CloudRug } from './art/CloudRug';
import { Desk } from './art/Desk';
import { ButterflyPicture, LittlePond, MushroomStool, Sunflower, WateringCan } from './art/garden';
import { MoonLamp } from './art/MoonLamp';
import { Drum, Guitar, LittlePiano, MusicBox, RecordPlayer } from './art/music';
import { BeachTowel, BoatPicture, FishTank, ShellLamp, WhalePillow } from './art/ocean';
import { Plant } from './art/Plant';
import { PuppyBed, PuppyBedFront } from './art/PuppyBed';
import { PlanetMobile, Robot, Rocket, RocketShadow, StarRug, Telescope } from './art/space';
import { StarPicture } from './art/StarPicture';
import { BulbTrophy, HeartTrophy, HourTrophy, MountainTrophy, PawTrophy, StarTrophy } from './art/trophies';

/** Floor items stand on the floor, wall items hang, and rugs lie flat behind everything else. */
export type Zone = 'floor' | 'wall' | 'rug';

export type Motion = 'bounce' | 'hop' | 'sway' | 'swing' | 'roll' | 'launch';
export type FloatKind = 'notes' | 'hearts' | 'bubbles' | 'steam' | 'stars';

export interface CatalogItem {
  /** Saved with the child's things. Never change or reuse one. */
  id: string;
  name: string;
  /** Which Collection tab it is in. */
  theme: 'basics' | 'cozy' | 'garden' | 'space' | 'ocean' | 'bakery' | 'music' | 'trophies';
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
  /** Drawn under Art, and left on the floor when the item moves. */
  Under?: ComponentType;
  /** How it moves when tapped. Otherwise floor items bounce, wall items swing, and rugs stay still. */
  motion?: Motion;
  /** Small shapes that rise from it when tapped. */
  floats?: FloatKind;
  sound?: 'tune' | 'drum';
  /** Can be switched on. The middle and size of its light, as shares of the item's width and height. */
  glow?: { x: number; y: number; size: number };
  /** Coco can nap in it. This is its near side, drawn over Coco. */
  NapFront?: ComponentType;
}

/** To add an item, add its drawing and one entry here. */
export const CATALOG: readonly CatalogItem[] = [
  { id: 'desk', name: 'Little Desk', theme: 'basics', zone: 'floor', price: null, width: 280, height: 230, x: 872, y: 400, line: 'My desk! It has room for all your books.', Art: Desk },
  { id: 'chair', name: 'Cozy Chair', theme: 'basics', zone: 'floor', price: null, width: 133, height: 180, x: 850, y: 500, line: 'This is the softest chair.', Art: Chair },
  { id: 'shelf', name: 'Bookshelf', theme: 'basics', zone: 'floor', price: null, width: 200, height: 300, x: 190, y: 292, line: 'So many stories! Which one is next?', Art: Bookshelf },
  { id: 'plant', name: 'Little Plant', theme: 'basics', zone: 'floor', price: 8, width: 117, height: 171, x: 396, y: 428, line: 'Hello, little plant.', Art: Plant, motion: 'sway' },
  { id: 'rug', name: 'Cloud Rug', theme: 'basics', zone: 'rug', price: 12, width: 460, height: 130, x: 410, y: 636, line: 'It feels like sitting on a cloud.', Art: CloudRug },
  { id: 'ball', name: 'Bouncy Ball', theme: 'basics', zone: 'floor', price: 5, width: 62, height: 62, x: 812, y: 704, line: 'Ball! After we study?', Art: Ball, Under: BallShadow, motion: 'roll' },
  { id: 'picture', name: 'Star Picture', theme: 'basics', zone: 'wall', price: 10, width: 142, height: 123, x: 930, y: 180, line: 'That star is for you.', Art: StarPicture },
  { id: 'bed', name: 'Puppy Bed', theme: 'basics', zone: 'floor', price: 25, width: 228, height: 142, x: 226, y: 620, line: 'My bed. I nap here after we read.', Art: PuppyBed, NapFront: PuppyBedFront },
  { id: 'lamp', name: 'Moon Lamp', theme: 'basics', zone: 'floor', price: 18, width: 120, height: 260, x: 400, y: 330, line: 'It glows like the moon.', Art: MoonLamp, glow: { x: 0.5, y: 0.21, size: 420 } },
  { id: 'teddy', name: 'Teddy Bear', theme: 'cozy', zone: 'floor', price: 9, width: 108, height: 126, x: 330, y: 600, line: 'Teddy gives the best hugs.', Art: Teddy, floats: 'hearts' },
  { id: 'lights', name: 'Fairy Lights', theme: 'cozy', zone: 'wall', price: 14, width: 320, height: 96, x: 846, y: 96, line: 'Twinkle, twinkle!', Art: FairyLights, glow: { x: 0.5, y: 0.6, size: 520 } },
  { id: 'beanbag', name: 'Beanbag', theme: 'cozy', zone: 'floor', price: 20, width: 200, height: 150, x: 190, y: 600, line: 'Squishy! Come and sit.', Art: Beanbag },
  { id: 'basket', name: 'Blanket Basket', theme: 'cozy', zone: 'floor', price: 12, width: 140, height: 130, x: 1020, y: 640, line: 'So many snuggly blankets.', Art: BlanketBasket },
  { id: 'clock', name: 'Paw Clock', theme: 'cozy', zone: 'wall', price: 11, width: 110, height: 110, x: 330, y: 170, line: 'Is it story time yet?', Art: PawClock },
  { id: 'sunflower', name: 'Sunflower', theme: 'garden', zone: 'floor', price: 9, width: 114, height: 200, x: 1050, y: 420, line: 'It smiles at the sun all day.', Art: Sunflower, motion: 'sway' },
  { id: 'watering-can', name: 'Watering Can', theme: 'garden', zone: 'floor', price: 7, width: 126, height: 99, x: 800, y: 680, line: 'The plants are thirsty!', Art: WateringCan, motion: 'hop' },
  { id: 'butterflies', name: 'Butterfly Picture', theme: 'garden', zone: 'wall', price: 12, width: 155, height: 120, x: 200, y: 170, line: 'Two butterflies, just like us.', Art: ButterflyPicture },
  { id: 'mushroom', name: 'Mushroom Stool', theme: 'garden', zone: 'floor', price: 16, width: 130, height: 130, x: 360, y: 640, line: 'A seat from the forest!', Art: MushroomStool },
  { id: 'pond', name: 'Little Pond', theme: 'garden', zone: 'rug', price: 15, width: 360, height: 120, x: 760, y: 680, line: 'Shh. The fish is reading.', Art: LittlePond, floats: 'bubbles' },
  { id: 'robot', name: 'Friendly Robot', theme: 'space', zone: 'floor', price: 14, width: 122, height: 160, x: 1040, y: 600, line: 'Beep boop. That means hello!', Art: Robot, motion: 'hop', floats: 'hearts' },
  { id: 'rocket', name: 'Rocket', theme: 'space', zone: 'floor', price: 22, width: 140, height: 240, x: 250, y: 440, line: 'Next stop, the moon!', Art: Rocket, Under: RocketShadow, motion: 'launch' },
  { id: 'mobile', name: 'Planet Mobile', theme: 'space', zone: 'wall', price: 16, width: 144, height: 180, x: 860, y: 120, line: 'I can count three planets.', Art: PlanetMobile },
  { id: 'star-rug', name: 'Starry Rug', theme: 'space', zone: 'rug', price: 13, width: 380, height: 120, x: 450, y: 680, line: 'Now we can sit in the sky.', Art: StarRug },
  { id: 'telescope', name: 'Telescope', theme: 'space', zone: 'floor', price: 20, width: 162, height: 210, x: 1000, y: 420, line: 'I can see a tiny star!', Art: Telescope },
  { id: 'whale', name: 'Whale Pillow', theme: 'ocean', zone: 'floor', price: 10, width: 140, height: 103, x: 330, y: 640, line: 'Shhh. It is dreaming of the sea.', Art: WhalePillow, motion: 'hop' },
  { id: 'fish-tank', name: 'Fish Tank', theme: 'ocean', zone: 'floor', price: 24, width: 190, height: 200, x: 980, y: 400, line: 'Hello, fish! Blub blub.', Art: FishTank, floats: 'bubbles' },
  { id: 'shell-lamp', name: 'Seashell Lamp', theme: 'ocean', zone: 'floor', price: 15, width: 108, height: 108, x: 810, y: 640, line: 'It shines like the inside of a shell.', Art: ShellLamp, glow: { x: 0.5, y: 0.48, size: 360 } },
  { id: 'boat-picture', name: 'Sailboat Picture', theme: 'ocean', zone: 'wall', price: 12, width: 152, height: 120, x: 210, y: 200, line: 'Where shall we sail today?', Art: BoatPicture },
  { id: 'towel', name: 'Beach Towel', theme: 'ocean', zone: 'rug', price: 11, width: 340, height: 115, x: 180, y: 680, line: 'I can almost hear the waves.', Art: BeachTowel },
  { id: 'cupcake-stool', name: 'Cupcake Stool', theme: 'bakery', zone: 'floor', price: 14, width: 124, height: 134, x: 350, y: 620, line: 'It is only a chair. I checked.', Art: CupcakeStool },
  { id: 'oven', name: 'Little Oven', theme: 'bakery', zone: 'floor', price: 25, width: 170, height: 210, x: 990, y: 390, line: 'Something smells yummy!', Art: LittleOven, floats: 'steam', glow: { x: 0.5, y: 0.65, size: 300 } },
  { id: 'cookie-jar', name: 'Cookie Jar', theme: 'bakery', zone: 'floor', price: 8, width: 88, height: 111, x: 1070, y: 650, line: 'One for you, one for me!', Art: CookieJar, motion: 'hop' },
  { id: 'cake', name: 'Cake Stand', theme: 'bakery', zone: 'floor', price: 13, width: 120, height: 138, x: 820, y: 640, line: 'Is it a party?', Art: CakeStand, floats: 'hearts' },
  { id: 'bakery-sign', name: 'Bakery Sign', theme: 'bakery', zone: 'wall', price: 11, width: 165, height: 120, x: 880, y: 130, line: 'Our bakery is open!', Art: BakerySign },
  { id: 'piano', name: 'Little Piano', theme: 'music', zone: 'floor', price: 28, width: 230, height: 210, x: 180, y: 390, line: 'Play me a song!', Art: LittlePiano, floats: 'notes', sound: 'tune' },
  { id: 'guitar', name: 'Guitar', theme: 'music', zone: 'floor', price: 18, width: 105, height: 220, x: 1070, y: 390, line: 'Strum, strum!', Art: Guitar, motion: 'sway', floats: 'notes', sound: 'tune' },
  { id: 'drum', name: 'Drum', theme: 'music', zone: 'floor', price: 10, width: 120, height: 113, x: 820, y: 660, line: 'Boom, boom, boom!', Art: Drum, motion: 'hop', floats: 'notes', sound: 'drum' },
  { id: 'music-box', name: 'Music Box', theme: 'music', zone: 'floor', price: 17, width: 110, height: 121, x: 360, y: 630, line: 'I know this one!', Art: MusicBox, floats: 'notes', sound: 'tune' },
  { id: 'record-player', name: 'Record Player', theme: 'music', zone: 'floor', price: 20, width: 170, height: 160, x: 180, y: 560, line: "Let's dance!", Art: RecordPlayer, floats: 'notes', sound: 'tune' },
  { id: 'trophy-first-session', name: 'Paw Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 360, y: 442, line: 'Our very first session!', Art: PawTrophy, floats: 'stars' },
  { id: 'trophy-first-goal', name: 'Star Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 430, y: 442, line: 'You reached your goal!', Art: StarTrophy, floats: 'stars' },
  { id: 'trophy-three-subjects', name: 'Bright Idea Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 800, y: 442, line: 'You are curious about everything!', Art: BulbTrophy, floats: 'stars' },
  { id: 'trophy-one-hour', name: 'Hourglass Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 900, y: 650, line: 'One whole hour, together.', Art: HourTrophy, floats: 'stars' },
  { id: 'trophy-ten-sessions', name: 'Good Company Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 300, y: 660, line: 'Ten times, side by side.', Art: HeartTrophy, floats: 'stars' },
  { id: 'trophy-five-hours', name: 'Mountain Trophy', theme: 'trophies', zone: 'floor', price: null, width: 92, height: 120, x: 1000, y: 650, line: 'Look how high we climbed!', Art: MountainTrophy, floats: 'stars' },
];

export const findItem = (id: string) => CATALOG.find((item) => item.id === id);
