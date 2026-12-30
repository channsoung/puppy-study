import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import {
  addCard,
  addSet,
  editCard,
  editSet,
  getCardSets,
  MAX_CARD_TEXT,
  MAX_SET_TITLE,
  removeCard,
  removeSet,
  setKnown,
  type CardSet,
  type CardText,
  type SetDraft,
} from '@/database/repositories/cards';
import type { Database } from '@/database/types';

interface CardState {
  sets: CardSet[];
  load: () => Promise<void>;
  /** The new set's ID, or null when it could not be saved. */
  addSet: (draft: SetDraft) => Promise<number | null>;
  /** These return false when the change could not be saved. */
  editSet: (id: number, draft: SetDraft) => Promise<boolean>;
  removeSet: (id: number) => Promise<boolean>;
  addCard: (setId: number, text: CardText) => Promise<boolean>;
  editCard: (id: number, text: CardText) => Promise<boolean>;
  removeCard: (id: number) => Promise<boolean>;
  setKnown: (id: number, known: boolean) => Promise<boolean>;
}

const clean = (text: string, max: number) => text.replace(/\s+/g, ' ').trim().slice(0, max).trim();

/** These return null when something is missing. */
export function cleanSet({ title, subjectId }: SetDraft): SetDraft | null {
  const words = clean(title, MAX_SET_TITLE);
  return words ? { title: words, subjectId } : null;
}
export function cleanCard({ front, back }: CardText): CardText | null {
  const card = { front: clean(front, MAX_CARD_TEXT), back: clean(back, MAX_CARD_TEXT) };
  return card.front && card.back ? card : null;
}

export const useCardStore = create<CardState>((set) => {
  const change = (update: (db: Database) => Promise<unknown>) =>
    inOrder(async () => {
      try {
        const db = await getDatabase();
        await update(db);
        set({ sets: await getCardSets(db) });
        return true;
      } catch (error) {
        console.error('Could not save the cards', error);
        return false;
      }
    });

  return {
    sets: [],
    load: async () => {
      await change(async () => undefined);
    },
    addSet: async (draft) => {
      const words = cleanSet(draft);
      let id: number | null = null;
      if (words) await change(async (db) => (id = await addSet(db, words, Date.now())));
      return id;
    },
    editSet: async (id, draft) => {
      const words = cleanSet(draft);
      return words !== null && change((db) => editSet(db, id, words));
    },
    removeSet: (id) => change((db) => removeSet(db, id)),
    addCard: async (setId, text) => {
      const words = cleanCard(text);
      return words !== null && change((db) => addCard(db, setId, words, Date.now()));
    },
    editCard: async (id, text) => {
      const words = cleanCard(text);
      return words !== null && change((db) => editCard(db, id, words));
    },
    removeCard: (id) => change((db) => removeCard(db, id)),
    setKnown: (id, known) => change((db) => setKnown(db, id, known)),
  };
});
