import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import type { FloatKind } from '../catalog';

const SIZE = 34;
const SPOTS = [
  { x: -0.7, delay: 0 },
  { x: 0.55, delay: 260 },
  { x: -0.05, delay: 520 },
];

function Shape({ kind }: { kind: FloatKind }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 40 40">
      {kind === 'notes' && (
        <Path
          d="M13 29 V9 L31 5 V25 M13 29 a5 4 0 1 1 -1 -3 M31 25 a5 4 0 1 1 -1 -3"
          fill="#7D6690"
          stroke="#7D6690"
          strokeWidth={3.5}
          fillRule="evenodd"
          fillOpacity={0}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {kind === 'hearts' && (
        <Path
          d="M20 34 C4 23 5 8 13 8 C18 8 20 13 20 13 C20 13 22 8 27 8 C35 8 36 23 20 34 Z"
          fill="#F29C93"
          stroke="#B97C8B"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      )}
      {kind === 'bubbles' && (
        <>
          <Circle cx={20} cy={20} r={13} fill="#DDF0F8" fillOpacity={0.8} stroke="#6F8FA3" strokeWidth={2.5} />
          <Path d="M13 17 q3 -6 9 -6" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      {kind === 'stars' && (
        <Path
          d="M20 5 L24.5 15 L35 16 L27 23.5 L29.5 34 L20 28.5 L10.5 34 L13 23.5 L5 16 L15.5 15 Z"
          fill="#F6D98B"
          stroke="#C99A3F"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      )}
      {kind === 'steam' && (
        <Path
          d="M20 35 C10 28 30 21 20 13 C16 10 18 6 21 4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={6}
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}

function Float({ kind, x, delay }: { kind: FloatKind; x: number; delay: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 1700, easing: Easing.out(Easing.ease) })));
  }, [progress, delay]);
  const style = useAnimatedStyle(() => {
    const time = progress.get();
    return {
      opacity: Math.min(1, time * 6) * Math.min(1, (1 - time) * 2.5),
      transform: [{ translateY: -70 * time }, { rotate: `${Math.sin(time * 6) * 10}deg` }],
    };
  });
  return (
    <Animated.View style={[styles.float, { left: x * SIZE * 1.4 - SIZE / 2 }, style]}>
      <Shape kind={kind} />
    </Animated.View>
  );
}

/** Three small shapes that rise once and fade. Give it a new key to play it again. */
export function Floats({ kind }: { kind: FloatKind }) {
  return (
    <View pointerEvents="none" style={styles.root}>
      {SPOTS.map(({ x, delay }) => (
        <Float key={x} kind={kind} x={x} delay={delay} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 0, height: 0 },
  float: { position: 'absolute', bottom: 0, width: SIZE, height: SIZE },
});
