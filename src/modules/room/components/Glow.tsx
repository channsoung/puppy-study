import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { useLessMovement } from '@/modules/settings/store';

/** Fades in and out. Stays mounted, so switching off can be seen too. */
function useFade(on: boolean) {
  const lessMovement = useLessMovement();
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.set(lessMovement ? Number(on) : withTiming(Number(on), { duration: 450 }));
  }, [shown, on, lessMovement]);
  return useAnimatedStyle(() => ({ opacity: shown.get() }));
}

/** Makes the room a little darker, so a lamp looks lit. */
export function Evening({ on }: { on: boolean }) {
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.evening, useFade(on)]} />;
}

export function Glow({ on, x, y, size, id }: { on: boolean; x: number; y: number; size: number; id: string }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.glow, { left: x - size / 2, top: y - size / 2, width: size, height: size }, useFade(on)]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={`glow-${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset={0} stopColor="#FFE9A8" stopOpacity={0.85} />
            <Stop offset={0.35} stopColor="#FFE3A0" stopOpacity={0.45} />
            <Stop offset={1} stopColor="#FFE3A0" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={50} cy={50} rx={50} ry={50} fill={`url(#glow-${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Above the furniture and Coco, and below the speech bubble.
  evening: { zIndex: 1500, backgroundColor: 'rgba(52, 56, 104, 0.34)' },
  glow: { position: 'absolute', zIndex: 1501 },
});
