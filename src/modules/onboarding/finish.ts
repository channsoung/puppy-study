import { findItem } from '@/modules/room/catalog';
import { placeInRoom } from '@/modules/room/layout';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';

/** Ends setup and puts the gift in the room. Returns false when it could not be saved. */
export async function finishSetup(giftId: string | null): Promise<boolean> {
  if (!(await useAppStore.getState().finishPersonalizing(giftId))) return false;
  const gift = giftId ? findItem(giftId) : undefined;
  if (!gift) return true;

  await useRoomStore.getState().load();
  const { owned, layouts, save } = useRoomStore.getState();
  const placements = layouts.bedroom;
  // If this fails, the gift is still in the tray when arranging the room.
  if (owned.includes(gift.id) && !placements.some(({ itemId }) => itemId === gift.id)) {
    await save('bedroom', [...placements, placeInRoom(gift, placements)]);
  }
  return true;
}
