import { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import type { CatalogItem, Motion } from '../catalog';

const to = (value: number, duration: number) => withTiming(value, { duration, easing: Easing.inOut(Easing.ease) });
const steps = (duration: number, ...values: number[]) =>
  withSequence(to(values[0]!, duration), ...values.slice(1).map((value) => to(value, duration)));

const ROLL = 110;

export function getMotion({ motion, zone }: CatalogItem): Motion | null {
  return motion ?? { floor: 'bounce' as const, wall: 'swing' as const, rug: null }[zone];
}

/** Every motion ends where it began, so tapping quickly never leaves an item out of place. */
export function useItemMotion(item: CatalogItem, scale: number) {
  const motion = getMotion(item);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const turn = useSharedValue(0);
  const stretch = useSharedValue(1);

  /** `toRight` is the way a ball rolls. */
  const play = (toRight: boolean) => {
    switch (motion) {
      case 'bounce':
        stretch.set(steps(130, 0.92, 1.05, 0.98, 1));
        break;
      case 'hop':
        y.set(steps(170, -26 * scale, 0, -12 * scale, 0));
        break;
      case 'sway':
        turn.set(steps(230, 6, -5, 3, -2, 0));
        break;
      case 'swing':
        turn.set(steps(240, 5, -4, 2.5, -1.5, 0));
        break;
      case 'roll': {
        const way = toRight ? 1 : -1;
        const angle = (ROLL / (item.width * 0.42)) * (180 / Math.PI);
        x.set(steps(800, way * ROLL * scale, 0));
        turn.set(steps(800, way * angle, 0));
        break;
      }
      case 'launch':
        y.set(withSequence(to(4 * scale, 160), to(-190 * scale, 1000), withDelay(500, to(0, 1300))));
        break;
    }
  };

  return {
    play,
    /** A rolling ball takes its shadow along. */
    outer: useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] })),
    inner: useAnimatedStyle(() => ({
      transform: [{ translateY: y.get() }, { rotate: `${turn.get()}deg` }, { scaleY: stretch.get() }],
    })),
    origin: motion === 'swing' ? '50% 0%' : motion === 'roll' ? '50% 50%' : '50% 100%',
  };
}
