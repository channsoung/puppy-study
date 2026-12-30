import { useReducedMotion } from 'react-native-reanimated';
import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import {
  finishOnboarding,
  finishPersonalizing,
  getProfile,
  saveNickname,
  savePuppyName,
  type Profile,
} from '@/database/repositories/profile';
import { getSettings, saveSettings, type Settings } from '@/database/repositories/settings';
import type { Database } from '@/database/types';

interface AppState {
  status: 'loading' | 'ready' | 'error';
  profile: Profile | null;
  settings: Settings;
  load: () => Promise<void>;
  /** These return false when the change could not be saved. */
  renamePuppy: (name: string) => Promise<boolean>;
  /** Null means no nickname. */
  setNickname: (nickname: string | null) => Promise<boolean>;
  finishOnboarding: () => Promise<boolean>;
  /** Gives the gift the first time only. */
  finishPersonalizing: (giftId: string | null) => Promise<boolean>;
  updateSettings: (change: Partial<Settings>) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => {
  const changeProfile = async (change: (db: Database) => Promise<void>) => {
    try {
      const db = await getDatabase();
      await inOrder(() => change(db));
      set({ profile: await getProfile(db) });
      return true;
    } catch (error) {
      console.error('Could not save the profile', error);
      return false;
    }
  };

  return {
    status: 'loading',
    profile: null,
    settings: {
      soundEnabled: false,
      reducedMotion: false,
      notificationsEnabled: true,
      studySound: 'off',
    },

    load: async () => {
      if (get().status === 'error') set({ status: 'loading' });
      try {
        const db = await getDatabase();
        const profile = await getProfile(db);
        const settings = await getSettings(db);
        set({ status: 'ready', profile, settings });
      } catch (error) {
        console.error('Could not open saved data', error);
        set({ status: 'error' });
      }
    },

    renamePuppy: (name) => changeProfile((db) => savePuppyName(db, name)),
    setNickname: (nickname) => changeProfile((db) => saveNickname(db, nickname)),
    finishOnboarding: () => changeProfile((db) => finishOnboarding(db)),
    finishPersonalizing: (giftId) =>
      changeProfile(async (db) => {
        await finishPersonalizing(db, giftId, Date.now());
      }),

    updateSettings: async (change) => {
      const previous = get().settings;
      const settings = { ...previous, ...change };
      set({ settings });
      try {
        const db = await getDatabase();
        await inOrder(() => saveSettings(db, settings));
        return true;
      } catch (error) {
        console.error('Could not save settings', error);
        set({ settings: previous });
        return false;
      }
    },
  };
});

/** True when either the app's switch or iPadOS Reduce Motion is on. */
export function useLessMovement(): boolean {
  const inApp = useAppStore((state) => state.settings.reducedMotion);
  const inSystem = useReducedMotion();
  return inApp || inSystem;
}
