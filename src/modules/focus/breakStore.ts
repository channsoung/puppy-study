import { create } from 'zustand';

import { useAppStore } from '@/modules/settings/store';

import { syncBreakNotification } from './notifications';

export const BREAK_MINUTES = 5;

interface BreakState {
  /** Null when there is no break. */
  endsAt: number | null;
  start: () => void;
  end: () => void;
}

/** A rest between sessions. It earns nothing, costs nothing, and is not saved. */
export const useBreakStore = create<BreakState>((set) => ({
  endsAt: null,
  start: () => {
    const endsAt = Date.now() + BREAK_MINUTES * 60_000;
    const { notificationsEnabled, soundEnabled } = useAppStore.getState().settings;
    set({ endsAt });
    if (notificationsEnabled) void syncBreakNotification(endsAt, soundEnabled);
  },
  end: () => {
    set({ endsAt: null });
    void syncBreakNotification(null, false);
  },
}));
