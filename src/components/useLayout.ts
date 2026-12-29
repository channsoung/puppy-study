import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { smallControl, space } from '@/theme';

const PAD_NAV = { width: 136, height: 108, margin: space[5] } as const;
const PHONE_NAV = { width: 136, height: 62, margin: space[3] } as const;

/** An iPhone, or a very small iPad window. */
export function useCompact(): boolean {
  const { width, height } = useWindowDimensions();
  return Math.min(width, height) < 600;
}

/** Orientation, plus the space each edge needs to clear the navigation and safe areas. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const compact = useCompact();
  const portrait = height > width;

  const nav = compact ? PHONE_NAV : PAD_NAV;
  const edge = compact ? space[4] : 28;
  return {
    portrait,
    compact,
    safe,
    nav,
    /** Height of the row with coins, level, and settings. */
    statusHeight: compact ? smallControl.phone : smallControl.pad,
    content: {
      top: safe.top + (compact ? space[2] : space[6]),
      right: safe.right + edge,
      bottom: portrait
        ? Math.max(safe.bottom, nav.margin) + nav.height + (compact ? space[4] : space[5])
        : safe.bottom + edge,
      left: portrait ? safe.left + edge : safe.left + nav.margin + nav.width + edge,
    },
  };
}
