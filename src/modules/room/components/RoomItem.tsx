import { useState } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { useLessMovement } from '@/modules/settings/store';
import { playSound } from '@/modules/sound/sounds';

import type { CatalogItem } from '../catalog';
import { Floats } from './Floats';
import { useItemMotion } from './useItemMotion';

interface RoomItemProps {
  item: CatalogItem;
  flipped: boolean;
  /** Where it stands on screen. */
  frame: ViewStyle & { left: number; top: number; width: number };
  scale: number;
  /** The way to the middle of the room. */
  toRight: boolean;
  /** Without this, the item is only a picture. */
  onPress?: () => void;
  /** For things that switch on and off. */
  lit?: boolean;
}

/** An item in the room that moves, and may make a sound, when tapped. */
export function RoomItem({ item, flipped, frame, scale, toRight, onPress, lit }: RoomItemProps) {
  const lessMovement = useLessMovement();
  const { play, outer, inner, origin } = useItemMotion(item, scale);
  const [taps, setTaps] = useState(0);

  const press = () => {
    if (!lessMovement) {
      play(toRight);
      setTaps(taps + 1);
    }
    if (item.sound) void playSound(item.sound);
    onPress?.();
  };

  return (
    <>
      <Pressable
        accessibilityRole={item.glow ? 'switch' : 'button'}
        accessibilityLabel={item.name}
        aria-checked={item.glow ? lit === true : undefined}
        disabled={!onPress}
        onPress={press}
        style={frame}
      >
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, outer]}>
          {item.Under && (
            <View style={StyleSheet.absoluteFill}>
              <item.Under />
            </View>
          )}
          <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: origin }, inner]}>
            <View style={[StyleSheet.absoluteFill, flipped && styles.flipped]}>
              <item.Art />
            </View>
          </Animated.View>
        </Animated.View>
      </Pressable>
      {item.floats && taps > 0 && (
        <View pointerEvents="none" style={[styles.floats, { left: frame.left + frame.width / 2, top: frame.top + 14 }]}>
          <Floats key={taps} kind={item.floats} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flipped: { transform: [{ scaleX: -1 }] },
  floats: { position: 'absolute', zIndex: 1600 },
});
