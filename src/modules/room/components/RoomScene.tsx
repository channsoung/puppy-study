import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { SpeechBubble } from '@/modules/companion/components/SpeechBubble';
import type { PuppyActivity } from '@/modules/companion/poses';
import { colors } from '@/theme';

import { RoomBackground } from '../art/RoomBackground';
import { findItem, type CatalogItem } from '../catalog';
import { COCO, getItemX, getRoomView, ROOM } from '../geometry';
import { COCO_DEPTH, getDepth, type Placement } from '../layout';
import { ItemArt } from './ItemArt';
import { MovableItem } from './MovableItem';

interface RoomSceneProps {
  activity: PuppyActivity;
  placements: readonly Placement[];
  speech?: string;
  onPet?: () => void;
  onItemPress?: (item: CatalogItem) => void;
  /** Turns on arranging: items can be chosen and dragged. */
  arrange?: {
    selectedId: string | null;
    onSelect: (itemId: string | null) => void;
    onMove: (itemId: string, x: number, y: number) => void;
  };
}

/** Coco's room, filling the screen. */
export function RoomScene({ activity, placements, speech, onPet, onItemPress, arrange }: RoomSceneProps) {
  const { width, height } = useWindowDimensions();
  const view = getRoomView(width, height);
  const portrait = height > width;

  const place = (x: number, y: number, w: number, h: number) =>
    ({
      position: 'absolute',
      left: (x - view.x) * view.scale,
      top: (y - view.y) * view.scale,
      width: w * view.scale,
      height: h * view.scale,
    }) as const;

  return (
    <View style={[StyleSheet.absoluteFill, styles.room]}>
      <View pointerEvents="none" style={place(0, ROOM.top, ROOM.width, ROOM.height)}>
        <RoomBackground scale={view.scale} />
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
              portrait={portrait}
              selected={arrange.selectedId === item.id}
              onSelect={() => arrange.onSelect(item.id)}
              onMove={(x, y) => arrange.onMove(item.id, x, y)}
            />
          );
        }
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            disabled={!onItemPress}
            onPress={() => onItemPress?.(item)}
            style={[
              place(getItemX(placement.x, item.width, portrait), placement.y, item.width, item.height),
              { zIndex: getDepth(item, placement.y) },
            ]}
          >
            <ItemArt itemId={item.id} flipped={placement.flipped} />
          </Pressable>
        );
      })}
      <View
        pointerEvents={arrange ? 'none' : 'auto'}
        style={[place(COCO.x, COCO.y, COCO.width, COCO.height), { zIndex: COCO_DEPTH }]}
      >
        <PuppyAvatar activity={activity} size={COCO.height * view.scale} onPet={onPet} />
      </View>
      {speech !== undefined && (
        <View
          pointerEvents="none"
          style={[
            styles.speech,
            { left: (COCO.centerX - view.x) * view.scale - 180, bottom: height - (402 - view.y) * view.scale },
          ]}
        >
          <SpeechBubble text={speech} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  room: { overflow: 'hidden', backgroundColor: colors.wall, zIndex: 0 },
  speech: { position: 'absolute', width: 360, alignItems: 'center', zIndex: 2000 },
});
