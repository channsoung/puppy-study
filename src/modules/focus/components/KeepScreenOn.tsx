import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

const TAG = 'focus-session';

/** Changes run in order, so a quick pause cannot turn this off before it is on. */
let queue: Promise<void> = Promise.resolve();
function inOrder(change: () => Promise<void>) {
  // The timer works without this, so a failure is not shown to the child.
  queue = queue.then(change).catch(() => undefined);
}

/** Keeps the countdown visible. Shown only while the timer runs, so a paused iPad can still sleep. */
export function KeepScreenOn() {
  useEffect(() => {
    inOrder(() => activateKeepAwakeAsync(TAG));
    return () => inOrder(() => deactivateKeepAwake(TAG));
  }, []);
  return null;
}
