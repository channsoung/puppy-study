import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@/theme';

export const NAV = { width: 136, height: 108, margin: space[5] } as const;

/** Orientation, plus the space each edge needs to clear the navigation and safe areas. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const portrait = height > width;

  const edge = 28;
  return {
    portrait,
    safe,
    content: {
      top: safe.top + space[6],
      right: safe.right + edge,
      bottom: portrait ? Math.max(safe.bottom, NAV.margin) + NAV.height + space[5] : safe.bottom + edge,
      left: portrait ? safe.left + edge : safe.left + NAV.margin + NAV.width + edge,
    },
  };
}
