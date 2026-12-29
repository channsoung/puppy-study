import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { SpeechBubble } from '@/modules/companion/components/SpeechBubble';
import type { PuppyActivity } from '@/modules/companion/poses';
import { colors } from '@/theme';

import { RoomBackground } from '../art/RoomBackground';
import { starterItems, type CatalogItem } from '../catalog';
import { COCO, getItemX, getRoomView, ROOM } from '../geometry';

interface RoomSceneProps {
  activity: PuppyActivity;
  speech: string;
  onPet?: () => void;
  onItemPress?: (item: CatalogItem) => void;
}

/** Coco's room, filling the screen. */
export function RoomScene({ activity, speech, onPet, onItemPress }: RoomSceneProps) {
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

  // Things standing lower in the room are nearer, so they are drawn later.
  const items = [...starterItems].sort((a, b) => a.y + a.height - (b.y + b.height));

  return (
    <View style={[StyleSheet.absoluteFill, styles.room]}>
      <View style={place(0, ROOM.top, ROOM.width, ROOM.height)}>
        <RoomBackground scale={view.scale} />
      </View>
      {items.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={item.name}
          disabled={!onItemPress}
          onPress={() => onItemPress?.(item)}
          style={place(getItemX(item.x, item.width, portrait), item.y, item.width, item.height)}
        >
          <item.Art />
        </Pressable>
      ))}
      <View style={place(COCO.x, COCO.y, COCO.width, COCO.height)}>
        <PuppyAvatar activity={activity} size={COCO.height * view.scale} onPet={onPet} />
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.speech,
          { left: (COCO.centerX - view.x) * view.scale - 180, bottom: height - (402 - view.y) * view.scale },
        ]}
      >
        <SpeechBubble text={speech} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { overflow: 'hidden', backgroundColor: colors.wall },
  speech: { position: 'absolute', width: 360, alignItems: 'center' },
});
