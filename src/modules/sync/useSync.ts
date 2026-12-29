import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useTaskStore } from '@/modules/activities/store';
import { useFocusStore } from '@/modules/focus/store';

import { isAvailable } from './config';
import { useSyncStore } from './store';

/** Waits a little, so ticking several tasks makes one request. */
const DELAY_MS = 3000;

/** Syncs when the app opens, after a session ends, and after the list changes. */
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
    const sessionEnded = useFocusStore.subscribe((now, before) => {
      if (now.reward && now.reward !== before.reward) soon(DELAY_MS);
    });
    return () => {
      if (timer) clearTimeout(timer);
      opened.remove();
      listChanged();
      sessionEnded();
    };
  }, [ready]);
}
