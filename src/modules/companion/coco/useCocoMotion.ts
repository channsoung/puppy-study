import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { Pose } from '../poses';

const ease = Easing.inOut(Easing.ease);
const to = (value: number, duration: number) => withTiming(value, { duration, easing: ease });
const loop = (...steps: number[]) => withRepeat(withSequence(steps[0]!, ...steps.slice(1)), -1);

const SETTLE = 260;

/**
 * Moves each part of Coco for a pose. Every change starts from the current position, so switching
 * poses never jumps. When `still` is true, Coco holds the pose without moving.
 */
export function useCocoMotion(pose: Pose, still: boolean, scale: number) {
  const tail = useSharedValue(0);
  const breath = useSharedValue(1);
  const lids = useSharedValue(1);
  const gaze = useSharedValue(0);
  const tilt = useSharedValue(pose.headTilt);
  const drop = useSharedValue(pose.headDrop);
  const ears = useSharedValue(pose.earTurn);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (still) {
      tail.set(0);
      breath.set(1);
      lids.set(1);
      gaze.set(0);
      hop.set(0);
      tilt.set(pose.headTilt);
      drop.set(pose.headDrop);
      ears.set(pose.earTurn);
      return;
    }

    tail.set(pose.tailWag ? loop(to(9, pose.tailWag / 2), to(-5, pose.tailWag / 2)) : to(0, SETTLE));
    breath.set(loop(to(1.018, pose.breath / 2), to(1, pose.breath / 2)));
    hop.set(pose.hop ? loop(to(-pose.hop, 200), to(0, 220), withDelay(380, to(0, 0))) : to(0, SETTLE));

    const canBlink = pose.eyes === 'open' || pose.eyes === 'reading';
    lids.set(canBlink ? loop(to(1, 80), withDelay(4400, to(0.08, 110)), to(1, 130)) : to(1, 0));

    // Reading follows a line of text, then returns to the start of the next one.
    gaze.set(pose.eyes === 'reading' ? loop(to(-2.5, 350), to(2.5, 2200)) : to(0, SETTLE));

    // A slight nod with the breath keeps the head from looking pasted on.
    drop.set(loop(to(pose.headDrop - 1, pose.breath / 2), to(pose.headDrop, pose.breath / 2)));
    tilt.set(to(pose.headTilt, SETTLE));
    ears.set(loop(to(pose.earTurn, SETTLE), withDelay(3100, to(pose.earTurn - 3, 120)), to(pose.earTurn, 160)));
  }, [pose, still, tail, breath, lids, gaze, tilt, drop, ears, hop]);

  return {
    whole: useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() * scale }] })),
    tail: useAnimatedStyle(() => ({ transform: [{ rotate: `${tail.get()}deg` }] })),
    body: useAnimatedStyle(() => ({ transform: [{ scaleY: breath.get() }] })),
    head: useAnimatedStyle(() => ({
      transform: [{ translateY: drop.get() * scale }, { rotate: `${tilt.get()}deg` }],
    })),
    leftEar: useAnimatedStyle(() => ({ transform: [{ rotate: `${-ears.get()}deg` }] })),
    rightEar: useAnimatedStyle(() => ({ transform: [{ rotate: `${ears.get()}deg` }] })),
    eyes: useAnimatedStyle(() => ({
      transform: [{ translateX: gaze.get() * scale }, { scaleY: lids.get() }],
    })),
  };
}
