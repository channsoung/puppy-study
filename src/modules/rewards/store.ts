import { useEffect } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { getProgressSummary, type ProgressSummary } from '@/database/repositories/rewards';
import { getLastDays, toLocalDate } from '@/modules/focus/session';

import { DEFAULT_RULES } from './rules';

interface ProgressState extends ProgressSummary {
  /** Reads everything again. On failure the last known values stay. */
  refresh: () => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set) => ({
  coins: 0,
  totalXp: 0,
  rules: DEFAULT_RULES,
  days: [],
  sessionsToday: 0,
  subjects: [],
  badgeIds: [],
  refresh: async () => {
    try {
      set(await getProgressSummary(await getDatabase(), getLastDays(Date.now())));
    } catch (error) {
      console.error('Could not read progress', error);
    }
  },
}));

export const selectMinutesToday = (state: ProgressSummary) => state.days[state.days.length - 1]?.minutes ?? 0;

/** Starts a new day on screen, both at midnight and when the app is opened again. */
export function useFreshDay() {
  useEffect(() => {
    const check = () => {
      const { days, refresh } = useProgressStore.getState();
      if (days[days.length - 1]?.date !== toLocalDate(Date.now())) void refresh();
    };
    check();
    const timer = setInterval(check, 30_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
}
