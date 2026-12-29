import { useReducedMotion } from 'react-native-reanimated';
import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { finishOnboarding, getProfile, savePuppyName, type Profile } from '@/database/repositories/profile';
import { getSettings, saveSettings, type Settings } from '@/database/repositories/settings';

interface AppState {
  status: 'loading' | 'ready' | 'error';
  profile: Profile | null;
  settings: Settings;
  load: () => Promise<void>;
  /** These return false when the change could not be saved. */
  renamePuppy: (name: string) => Promise<boolean>;
  finishOnboarding: () => Promise<boolean>;
  updateSettings: (change: Partial<Settings>) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => ({
  status: 'loading',
  profile: null,
  settings: { soundEnabled: false, reducedMotion: false, notificationsEnabled: true },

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

  renamePuppy: async (name) => {
    try {
      const db = await getDatabase();
      await inOrder(() => savePuppyName(db, name));
      set({ profile: await getProfile(db) });
      return true;
    } catch (error) {
      console.error('Could not save the name', error);
      return false;
    }
  },

  finishOnboarding: async () => {
    try {
      const db = await getDatabase();
      await inOrder(() => finishOnboarding(db));
      set({ profile: await getProfile(db) });
      return true;
    } catch (error) {
      console.error('Could not save progress', error);
      return false;
    }
  },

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
}));

/** True when either the app's switch or iPadOS Reduce Motion is on. */
export function useLessMovement(): boolean {
  const inApp = useAppStore((state) => state.settings.reducedMotion);
  const inSystem = useReducedMotion();
  return inApp || inSystem;
}
