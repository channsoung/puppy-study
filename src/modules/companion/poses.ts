export type PuppyActivity = 'idle' | 'curious' | 'studying' | 'happy' | 'sleeping' | 'celebrating';

export interface Pose {
  /** What VoiceOver says after the puppy's name. */
  description: string;
  eyes: 'open' | 'happy' | 'closed' | 'reading';
  mouth: 'smile' | 'open';
  paws: 'down' | 'up' | 'book';
  /** Degrees. Positive tips the head to the right. */
  headTilt: number;
  /** Drawing units. Positive lowers the head. */
  headDrop: number;
  /** Degrees each ear turns outward. Negative raises them. */
  earTurn: number;
  /** Milliseconds for one full wag. Null keeps the tail still. */
  tailWag: number | null;
  /** Milliseconds for one full breath. */
  breath: number;
  /** Drawing units Coco hops. Zero stays seated. */
  hop: number;
}

const rest: Pose = {
  description: 'sitting',
  eyes: 'open',
  mouth: 'smile',
  paws: 'down',
  headTilt: 0,
  headDrop: 0,
  earTurn: 0,
  tailWag: 1600,
  breath: 3600,
  hop: 0,
};

/** Every pose is Coco at rest with a few changes, which keeps them recognizably the same puppy. */
export const poses: Record<PuppyActivity, Pose> = {
  idle: rest,
  curious: { ...rest, description: 'tilting their head', headTilt: 8, earTurn: -4, tailWag: 1200 },
  studying: { ...rest, description: 'reading a book', eyes: 'reading', paws: 'book', headDrop: 3, tailWag: 2600 },
  happy: { ...rest, description: 'smiling', eyes: 'happy', mouth: 'open', headTilt: -5, tailWag: 520, hop: 5 },
  sleeping: {
    ...rest,
    description: 'sleeping',
    eyes: 'closed',
    headTilt: 5,
    headDrop: 12,
    earTurn: 7,
    tailWag: null,
    breath: 5200,
  },
  celebrating: {
    ...rest,
    description: 'cheering with both paws up',
    eyes: 'happy',
    mouth: 'open',
    paws: 'up',
    tailWag: 420,
    hop: 12,
  },
};

export const activities = Object.keys(poses) as PuppyActivity[];
