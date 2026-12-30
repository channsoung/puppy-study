import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useTaskStore } from '@/modules/activities/store';
import { useCardStore } from '@/modules/cards/store';
import { useFocusStore } from '@/modules/focus/store';
import { useProgressStore } from '@/modules/rewards/store';

import { isAvailable } from './config';
import { useSyncStore } from './store';

/** Waits a little, so ticking several tasks makes one request. */
const DELAY_MS = 3000;

/** Syncs when the app opens, after a session ends, and after the list, cards, or study time change. */
export function useSync(ready: boolean) {
  useEffect(() => {
    if (!ready || !isAvailable) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const soon = (delay: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void useSyncStore.getState().sync(), delay);
    };

    void useSyncStore
      .getState()
      .load()
      .then(() => soon(0));
    const opened = AppState.addEventListener('change', (state) => {
      if (state === 'active') soon(0);
    });
    const listChanged = useTaskStore.subscribe((now, before) => {
      if (now.tasks !== before.tasks) soon(DELAY_MS);
    });
    const cardsChanged = useCardStore.subscribe((now, before) => {
      if (now.sets !== before.sets) soon(DELAY_MS);
    });
    const sessionEnded = useFocusStore.subscribe((now, before) => {
      if (now.reward && now.reward !== before.reward) soon(DELAY_MS);
    });
    const minutes = ({ days }: { days: { minutes: number }[] }) => days.reduce((sum, day) => sum + day.minutes, 0);
    const timeCorrected = useProgressStore.subscribe((now, before) => {
      if (now.days !== before.days && minutes(now) !== minutes(before)) soon(DELAY_MS);
    });
    return () => {
      if (timer) clearTimeout(timer);
      opened.remove();
      listChanged();
      cardsChanged();
      sessionEnded();
      timeCorrected();
    };
  }, [ready]);
}
