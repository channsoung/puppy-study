import { useIsFocused } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { Look } from '@/database/repositories/look';
import { BANDANAS, COATS, pick } from '@/modules/look/options';
import { useLookStore } from '@/modules/look/store';
import { useAppStore, useLessMovement } from '@/modules/settings/store';

import { Bandana, Body, Book, CANVAS, Eyes, HAT_ROOM, Head, LeftEar, Outfit, RaisedPaws, ReadingFace, RightEar, Shadow, Tail } from '../coco/art';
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
  /** Shows this instead of the saved look, to try something on. */
  look?: Look;
  /** Lets a hat rise above the frame. Otherwise Coco is drawn smaller, so the hat fits inside. */
  hatOutside?: boolean;
}

/** Memoized, so a ticking countdown beside Coco does not redraw Coco. */
export const PuppyAvatar = memo(function PuppyAvatar({ activity, size, onPet, accessibilityLabel, look: trying, hatOutside = false }: PuppyAvatarProps) {
  const name = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const saved = useLookStore((state) => state.look);
  const { coat: coatId, bandana, hat, glasses, neck } = trying ?? saved;
  const coat = pick(COATS, coatId);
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
  const fits = !hat || hatOutside;
  const scale = size / (CANVAS.height + (fits ? 0 : HAT_ROOM));
  const motion = useCocoMotion(pose, lessMovement || !focused, scale);
  const frame = { width: (CANVAS.width / CANVAS.height) * size, height: size };
  const canvas = { width: CANVAS.width * scale, height: CANVAS.height * scale };
  const pivot = (x: number, y: number) => ({ transformOrigin: [x * scale, y * scale, 0] });
  const layer = StyleSheet.absoluteFill;

  const drawing = (
    <View style={[styles.canvas, canvas]}>
      <Shadow />
      <Animated.View style={[layer, motion.whole]}>
        <Animated.View style={[layer, pivot(172, 226), motion.tail]}>
          <Tail coat={coat} />
        </Animated.View>
        <Animated.View style={[layer, pivot(120, 256), motion.body]}>
          <Body coat={coat} frontLegs={pose.paws === 'down'} />
        </Animated.View>
        {neck ? <Outfit id={neck} /> : <Bandana color={pick(BANDANAS, bandana)} />}
        <Animated.View style={[layer, pivot(120, 160), motion.head]}>
          <Animated.View style={[layer, pivot(80, 74), motion.leftEar]}>
            <LeftEar coat={coat} />
          </Animated.View>
          <Animated.View style={[layer, pivot(160, 74), motion.rightEar]}>
            <RightEar coat={coat} />
          </Animated.View>
          <Head coat={coat} mouth={pose.mouth} />
          <Animated.View style={[layer, pivot(120, 115), motion.eyes]}>
            <Eyes look={pose.eyes} />
          </Animated.View>
          {pose.eyes === 'reading' && <ReadingFace glasses={!glasses} />}
          {glasses && <Outfit id={glasses} />}
          {hat && <Outfit id={hat} />}
        </Animated.View>
        {pose.paws === 'up' && <RaisedPaws coat={coat} />}
        {pose.paws === 'book' && <Book coat={coat} />}
      </Animated.View>
    </View>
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

const styles = StyleSheet.create({
  canvas: { position: 'absolute', bottom: 0, alignSelf: 'center' },
});
