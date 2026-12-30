import { useTaskStore } from './activities/store';
import { useCardStore } from './cards/store';
import { useFocusStore } from './focus/store';
import { useLookStore } from './look/store';
import { useRoomStore } from './room/store';
import { useAppStore } from './settings/store';

/** Reads everything from the database, at launch and after restoring a backup. */
export async function loadSavedData(): Promise<void> {
  // Settings come first, because the timer uses them for its notification.
  await useAppStore.getState().load();
  await useLookStore.getState().load();
  await useFocusStore.getState().load();
  await useRoomStore.getState().load();
  await useTaskStore.getState().load();
  await useCardStore.getState().load();
}
