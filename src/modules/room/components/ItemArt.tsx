import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { findItem } from '../catalog';

interface ItemArtProps {
  itemId: string;
  /** Without a size, the drawing fills its parent. */
  width?: number;
  height?: number;
  flipped?: boolean;
}

/** An item's drawing. Memoized, so dragging never redraws it. */
export const ItemArt = memo(function ItemArt({ itemId, width, height, flipped = false }: ItemArtProps) {
  const item = findItem(itemId);
  if (!item) return null;
  return (
    <View
      pointerEvents="none"
      style={[width === undefined ? StyleSheet.absoluteFill : { width, height }, flipped && styles.flipped]}
    >
      {item.Under && (
        <View style={StyleSheet.absoluteFill}>
          <item.Under />
        </View>
      )}
      <item.Art />
    </View>
  );
});

/** The largest size that fits a box, up to a maximum scale. */
export function fitItem(itemId: string, boxWidth: number, boxHeight: number, maxScale = 1.35) {
  const item = findItem(itemId);
  if (!item) return { width: 0, height: 0 };
  const scale = Math.min(boxWidth / item.width, boxHeight / item.height, maxScale);
  return { width: item.width * scale, height: item.height * scale };
}

const styles = StyleSheet.create({
  flipped: { transform: [{ scaleX: -1 }] },
});
