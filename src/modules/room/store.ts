import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { buyItem, getLayout, getOwnedItems, saveLayout, type PurchaseResult } from '@/database/repositories/room';
import { toLocalDate } from '@/modules/focus/session';
import { useProgressStore } from '@/modules/rewards/store';
import { findPrice } from '@/modules/shop/shop';
import { playSound } from '@/modules/sound/sounds';

import { fromSaved, toSaved, type Placement } from './layout';

interface RoomState {
  status: 'loading' | 'ready' | 'error';
  /** Catalog IDs, oldest first. */
  owned: string[];
  placements: Placement[];
  load: () => Promise<void>;
  buy: (itemId: string) => Promise<PurchaseResult | 'failed'>;
  /** Returns false when the room could not be saved. */
  save: (placements: Placement[]) => Promise<boolean>;
}

export const useRoomStore = create<RoomState>((set, get) => ({
  status: 'loading',
  owned: [],
  placements: [],

  load: () =>
    inOrder(async () => {
      if (get().status === 'error') set({ status: 'loading' });
      try {
        const db = await getDatabase();
        set({ status: 'ready', owned: await getOwnedItems(db), placements: fromSaved(await getLayout(db)) });
      } catch (error) {
        console.error('Could not open the room', error);
        set({ status: 'error' });
      }
    }),

  buy: (itemId) =>
    inOrder(async () => {
      try {
        const price = findPrice(itemId);
        if (price == null) throw new Error(`"${itemId}" is not for sale.`);
        const db = await getDatabase();
        const now = Date.now();
        const result = await buyItem(db, { id: itemId, price }, now, toLocalDate(now));
        set({ owned: await getOwnedItems(db) });
        await useProgressStore.getState().refresh();
        if (result === 'bought') void playSound('newItem');
        return result;
      } catch (error) {
        console.error('Could not buy the item', error);
        return 'failed';
      }
    }),

  save: (placements) =>
    inOrder(async () => {
      try {
        await saveLayout(await getDatabase(), toSaved(placements));
        set({ placements });
        return true;
      } catch (error) {
        console.error('Could not save the room', error);
        return false;
      }
    }),
}));
