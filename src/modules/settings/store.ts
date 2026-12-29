import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { getProfile, type Profile } from '@/database/repositories/profile';
import { getSettings, saveSettings, type Settings } from '@/database/repositories/settings';

interface AppState {
  status: 'loading' | 'ready' | 'error';
  profile: Profile | null;
  settings: Settings;
  load: () => Promise<void>;
  updateSettings: (change: Partial<Settings>) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  status: 'loading',
  profile: null,
  settings: { soundEnabled: false, reducedMotion: false },

  load: async () => {
    set({ status: 'loading' });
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

  updateSettings: async (change) => {
    const previous = get().settings;
    const settings = { ...previous, ...change };
    set({ settings });
    try {
      await saveSettings(await getDatabase(), settings);
    } catch (error) {
      console.error('Could not save settings', error);
      set({ settings: previous });
    }
  },
}));
