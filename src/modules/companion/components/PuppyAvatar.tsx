import { useIsFocused } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useAppStore, useLessMovement } from '@/modules/settings/store';

import { Bandana, Body, Book, CANVAS, Eyes, Head, LeftEar, RaisedPaws, ReadingFace, RightEar, Shadow, Tail } from '../coco/art';
import { useCocoMotion } from '../coco/useCocoMotion';
import { poses, type PuppyActivity } from '../poses';

/** How long Coco stays happy after being petted. */
export const PET_REACTION_MS = 1800;

interface PuppyAvatarProps {
  activity: PuppyActivity;
  /** Height in points. */
  size: number;
  /** Makes Coco tappable. Coco reacts, then returns to the current activity. */
  onPet?: () => void;
  accessibilityLabel?: string;
}

/** Memoized, so a ticking countdown beside Coco does not redraw Coco. */
export const PuppyAvatar = memo(function PuppyAvatar({ activity, size, onPet, accessibilityLabel }: PuppyAvatarProps) {
  const name = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const lessMovement = useLessMovement();
  const focused = useIsFocused();
  const [petted, setPetted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const pose = poses[petted ? 'happy' : activity];
  const scale = size / CANVAS.height;
  const motion = useCocoMotion(pose, lessMovement || !focused, scale);
  const frame = { width: CANVAS.width * scale, height: size };
  const pivot = (x: number, y: number) => ({ transformOrigin: [x * scale, y * scale, 0] });
  const layer = StyleSheet.absoluteFill;

  const drawing = (
    <>
      <Shadow />
      <Animated.View style={[layer, motion.whole]}>
        <Animated.View style={[layer, pivot(172, 226), motion.tail]}>
          <Tail />
        </Animated.View>
        <Animated.View style={[layer, pivot(120, 256), motion.body]}>
          <Body frontLegs={pose.paws === 'down'} />
        </Animated.View>
        <Bandana />
        <Animated.View style={[layer, pivot(120, 160), motion.head]}>
          <Animated.View style={[layer, pivot(80, 74), motion.leftEar]}>
            <LeftEar />
          </Animated.View>
          <Animated.View style={[layer, pivot(160, 74), motion.rightEar]}>
            <RightEar />
          </Animated.View>
          <Head mouth={pose.mouth} />
          <Animated.View style={[layer, pivot(120, 115), motion.eyes]}>
            <Eyes look={pose.eyes} />
          </Animated.View>
          {pose.eyes === 'reading' && <ReadingFace />}
        </Animated.View>
        {pose.paws === 'up' && <RaisedPaws />}
        {pose.paws === 'book' && <Book />}
      </Animated.View>
    </>
  );

  const label = accessibilityLabel ?? `${name} the Corgi puppy, ${pose.description}`;

  if (!onPet) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label} style={frame}>
        {drawing}
      </View>
    );
  }

  const pet = () => {
    if (timer.current) clearTimeout(timer.current);
    setPetted(true);
    timer.current = setTimeout(() => setPetted(false), PET_REACTION_MS);
    onPet();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={`Pets ${name}`}
      onPress={pet}
      style={frame}
    >
      {drawing}
    </Pressable>
  );
});
