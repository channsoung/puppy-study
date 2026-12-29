import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { buyItem, getLayout, getOwnedItems, saveLayout, type PurchaseResult } from '@/database/repositories/room';
import { toLocalDate } from '@/modules/focus/session';
import { useProgressStore } from '@/modules/rewards/store';
import { findPrice } from '@/modules/shop/shop';
import { playSound } from '@/modules/sound/sounds';

import { fromSaved, toSaved, type Placement } from './layout';
import type { RoomId } from './rooms';

interface RoomState {
  status: 'loading' | 'ready' | 'error';
  /** Catalog IDs, oldest first. */
  owned: string[];
  /** Where things stand in each room. */
  layouts: Record<RoomId, Placement[]>;
  /** The room Coco is in. The app always opens in the bedroom. */
  room: RoomId;
  enter: (room: RoomId) => void;
  load: () => Promise<void>;
  buy: (itemId: string) => Promise<PurchaseResult | 'failed'>;
  /** Returns false when the room could not be saved. */
  save: (room: RoomId, placements: Placement[]) => Promise<boolean>;
}

export const useRoomStore = create<RoomState>((set, get) => ({
  status: 'loading',
  owned: [],
  layouts: { bedroom: [], garden: [] },
  room: 'bedroom',
  enter: (room) => set({ room }),

  load: () =>
    inOrder(async () => {
      if (get().status === 'error') set({ status: 'loading' });
      try {
        const db = await getDatabase();
        const saved = await getLayout(db);
        const inRoom = (id: RoomId) => fromSaved(saved.filter(({ room }) => room === id));
        set({
          status: 'ready',
          owned: await getOwnedItems(db),
          layouts: { bedroom: inRoom('bedroom'), garden: inRoom('garden') },
        });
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

  save: (room, placements) =>
    inOrder(async () => {
      try {
        await saveLayout(await getDatabase(), room, toSaved(placements));
        const placed = new Set(placements.map(({ itemId }) => itemId));
        const without = (items: Placement[]) => items.filter(({ itemId }) => !placed.has(itemId));
        const { bedroom, garden } = get().layouts;
        set({ layouts: { bedroom: without(bedroom), garden: without(garden), [room]: placements } });
        return true;
      } catch (error) {
        console.error('Could not save the room', error);
        return false;
      }
    }),
}));
