import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { SpeechBubble } from '@/modules/companion/components/SpeechBubble';
import type { PuppyActivity } from '@/modules/companion/poses';
import type { Look } from '@/database/repositories/look';
import { FLOORS, pick, WALLS } from '@/modules/look/options';
import { useLookStore } from '@/modules/look/store';
import { useLessMovement } from '@/modules/settings/store';
import { colors } from '@/theme';

import { GardenBackground } from '../art/GardenBackground';
import { RoomBackground } from '../art/RoomBackground';
import { findItem, type CatalogItem } from '../catalog';
import { COCO, getItemX, getRoomView, ROOM, type Preview } from '../geometry';
import { COCO_DEPTH, getDepth, type Placement } from '../layout';
import type { RoomId } from '../rooms';
import { Evening, Glow } from './Glow';
import { MovableItem } from './MovableItem';
import { RoomItem } from './RoomItem';
import { useRoomPlay } from './useRoomPlay';

/** Coco in the bed, next to Coco on the rug. */
const NAP_SCALE = 0.6;
/** How far down the bed Coco lies, as a share of its height. */
const NAP_DEPTH = 0.84;

interface RoomSceneProps {
  activity: PuppyActivity;
  room?: RoomId;
  placements: readonly Placement[];
  speech?: string;
  onPet?: () => void;
  /** Turns on playing: items react when tapped. */
  onItemPress?: (item: CatalogItem) => void;
  /** Shows this instead of the saved look, to try something on. */
  look?: Look;
  /** Draws a small picture of the room instead of filling the screen. */
  preview?: { width: number; height: number; show: Preview };
  /** Turns on arranging: items can be chosen and dragged. */
  arrange?: {
    selectedId: string | null;
    onSelect: (itemId: string | null) => void;
    onMove: (itemId: string, x: number, y: number) => void;
  };
}

/** Walks Coco between the rug and the bed. */
function useCocoPlace(x: number, y: number, size: number) {
  const lessMovement = useLessMovement();
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  const scale = useSharedValue(size);
  useEffect(() => {
    const to = (value: number) =>
      lessMovement ? value : withTiming(value, { duration: 700, easing: Easing.inOut(Easing.ease) });
    left.set(to(x));
    top.set(to(y));
    scale.set(to(size));
  }, [left, top, scale, x, y, size, lessMovement]);
  return useAnimatedStyle(() => ({
    transform: [{ translateX: left.get() }, { translateY: top.get() }, { scale: scale.get() }],
  }));
}

/** Coco's room, filling the screen. */
export function RoomScene({
  activity,
  room = 'bedroom',
  placements,
  speech,
  onPet,
  onItemPress,
  look: trying,
  preview,
  arrange,
}: RoomSceneProps) {
  const window = useWindowDimensions();
  const { width, height } = preview ?? window;
  const view = getRoomView(width, height, preview?.show);
  const saved = useLookStore((state) => state.look);
  const look = trying ?? saved;

  const { lit, napIn, use, wake } = useRoomPlay();
  const bedItem = napIn ? findItem(napIn) : undefined;
  const bedPlace = placements.find(({ itemId }) => itemId === napIn);
  const nap =
    bedItem && bedPlace
      ? {
          item: bedItem,
          x: getItemX(bedPlace.x, bedItem.width, view),
          y: bedPlace.y,
          depth: getDepth(bedItem, bedPlace.y),
          centerX: getItemX(bedPlace.x, bedItem.width, view) + bedItem.width / 2,
          bottom: bedPlace.y + bedItem.height * NAP_DEPTH,
        }
      : null;
  const cocoX = COCO.x + COCO.width / 2;
  const moved = useCocoPlace(
    nap ? (nap.centerX - cocoX) * view.scale : 0,
    nap ? (nap.bottom - (COCO.y + COCO.height)) * view.scale : 0,
    nap ? NAP_SCALE : 1,
  );

  // Above Coco, or above Coco's hat. In a small preview it may cover the hat, so the words still fit.
  const cocoTop = nap ? nap.bottom - (COCO.height + (look.hat ? 60 : 10)) * NAP_SCALE : look.hat ? 352 : 402;
  const aboveCoco = height - (cocoTop - view.y) * view.scale;
  const speechBottom = preview ? Math.min(aboveCoco, height - 64) : aboveCoco;

  const place = (x: number, y: number, w: number, h: number) =>
    ({
      position: 'absolute',
      left: (x - view.x) * view.scale,
      top: (y - view.y) * view.scale,
      width: w * view.scale,
      height: h * view.scale,
    }) as const;

  return (
    <View
      aria-hidden={preview !== undefined}
      pointerEvents={preview ? 'none' : 'auto'}
      style={[preview ? { width, height } : StyleSheet.absoluteFill, styles.room]}
    >
      <View pointerEvents="none" style={place(0, ROOM.top, ROOM.width, ROOM.height)}>
        {room === 'garden' ? (
          <GardenBackground scale={view.scale} />
        ) : (
          <RoomBackground scale={view.scale} wall={pick(WALLS, look.wall)} floor={pick(FLOORS, look.floor)} />
        )}
      </View>
      {arrange && (
        <Pressable accessible={false} onPress={() => arrange.onSelect(null)} style={StyleSheet.absoluteFill} />
      )}
      {placements.map((placement) => {
        const item = findItem(placement.itemId);
        if (!item) return null;
        if (arrange) {
          return (
            <MovableItem
              key={item.id}
              item={item}
              placement={placement}
              view={view}
              selected={arrange.selectedId === item.id}
              onSelect={() => arrange.onSelect(item.id)}
              onMove={(x, y) => arrange.onMove(item.id, x, y)}
            />
          );
        }
        return (
          <RoomItem
            key={item.id}
            item={item}
            flipped={placement.flipped}
            scale={view.scale}
            toRight={placement.x + item.width / 2 < COCO.centerX}
            lit={lit.includes(item.id)}
            onPress={
              onItemPress &&
              (() => {
                use(item);
                onItemPress(item);
              })
            }
            frame={{
              ...place(getItemX(placement.x, item.width, view), placement.y, item.width, item.height),
              zIndex: getDepth(item, placement.y),
            }}
          />
        );
      })}
      <Animated.View
        pointerEvents={arrange ? 'none' : 'auto'}
        style={[
          place(COCO.x, COCO.y, COCO.width, COCO.height),
          styles.coco,
          { zIndex: nap ? nap.depth : COCO_DEPTH },
          moved,
        ]}
      >
        <PuppyAvatar
          activity={nap ? 'sleeping' : activity}
          size={COCO.height * view.scale}
          onPet={
            onPet &&
            (() => {
              wake();
              onPet();
            })
          }
          look={look}
          hatOutside
        />
      </Animated.View>
      {nap?.item.NapFront && (
        <View
          pointerEvents="none"
          style={[place(nap.x, nap.y, nap.item.width, nap.item.height), { zIndex: nap.depth + 1 }]}
        >
          <nap.item.NapFront />
        </View>
      )}
      <Evening on={lit.length > 0} />
      {placements.map(({ itemId, x, y }) => {
        const item = findItem(itemId);
        if (!item?.glow || !onItemPress) return null;
        return (
          <Glow
            key={itemId}
            id={itemId}
            on={lit.includes(itemId)}
            x={(getItemX(x, item.width, view) + item.width * item.glow.x - view.x) * view.scale}
            y={(y + item.height * item.glow.y - view.y) * view.scale}
            size={item.glow.size * view.scale}
          />
        );
      })}
      {speech !== undefined && (
        <View
          pointerEvents="none"
          style={[
            styles.speech,
            { left: ((nap ? nap.centerX : COCO.centerX) - view.x) * view.scale - 180, bottom: speechBottom },
          ]}
        >
          <SpeechBubble text={nap ? 'Zzz...' : speech} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  room: { overflow: 'hidden', backgroundColor: colors.wall, zIndex: 0 },
  coco: { transformOrigin: '50% 100%' },
  speech: { position: 'absolute', width: 360, alignItems: 'center', zIndex: 2000 },
});
