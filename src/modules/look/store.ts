import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { getLook, saveLook, type Look } from '@/database/repositories/look';

import { FLOORS, WALLS, WEARABLES } from './options';

export const DEFAULT_LOOK: Look = {
  coat: 'orange',
  bandana: 'blue',
  hat: null,
  glasses: null,
  neck: null,
  wall: 'wall-blue',
  floor: 'floor-oak',
};

interface LookState {
  look: Look;
  load: () => Promise<void>;
  /** Returns false, and keeps the old look, if it could not be saved. */
  change: (change: Partial<Look>) => Promise<boolean>;
}

const PAID = new Set([...WALLS, ...FLOORS, ...WEARABLES].filter(({ price }) => price !== null).map(({ id }) => id));

export const useLookStore = create<LookState>((set, get) => ({
  look: DEFAULT_LOOK,
  load: () =>
    inOrder(async () => {
      try {
        set({ look: await getLook(await getDatabase()) });
      } catch (error) {
        // Looks are not worth stopping the app for. The other stores report a broken database.
        console.error('Could not read the look', error);
      }
    }),
  change: (change) =>
    inOrder(async () => {
      const look = { ...get().look, ...change };
      const mustOwn = Object.values(change).filter((id): id is string => typeof id === 'string' && PAID.has(id));
      try {
        await saveLook(await getDatabase(), look, mustOwn);
        set({ look });
        return true;
      } catch (error) {
        console.error('Could not save the look', error);
        return false;
      }
    }),
}));
