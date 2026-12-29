import { useEffect, useRef } from 'react';
import { StyleSheet, type GestureResponderEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { colors, radius } from '@/theme';

import type { CatalogItem } from '../catalog';
import { getItemX, getSavedX, type RoomView } from '../geometry';
import { getDepth, keepInRoom, type Placement } from '../layout';
import { ItemArt } from './ItemArt';

const STEP = 24;
const MOVES = [
  { name: 'left', label: 'Move left', x: -STEP, y: 0 },
  { name: 'right', label: 'Move right', x: STEP, y: 0 },
  { name: 'up', label: 'Move up', x: 0, y: -STEP },
  { name: 'down', label: 'Move down', x: 0, y: STEP },
];

interface MovableItemProps {
  item: CatalogItem;
  placement: Placement;
  view: RoomView;
  portrait: boolean;
  selected: boolean;
  onSelect: () => void;
  /** Called once, when the finger lifts. */
  onMove: (x: number, y: number) => void;
}

/** Follows the finger that picked it up, and ignores any others. */
function getTouch(event: GestureResponderEvent, id: string | null) {
  const { touches } = event.nativeEvent;
  return touches.find((touch) => String(touch.identifier) === id) ?? null;
}

export function MovableItem({ item, placement, view, portrait, selected, onSelect, onMove }: MovableItemProps) {
  const toScreen = (x: number, y: number) => ({
    left: (getItemX(x, item.width, portrait) - view.x) * view.scale,
    top: (y - view.y) * view.scale,
  });
  const place = toScreen(placement.x, placement.y);
  const left = useSharedValue(place.left);
  const top = useSharedValue(place.top);
  const drag = useRef<{ touch: string; pageX: number; pageY: number; x: number; y: number } | null>(null);
  const latest = useRef({ x: placement.x, y: placement.y });

  useEffect(() => {
    left.set(place.left);
    top.set(place.top);
    latest.current = { x: placement.x, y: placement.y };
  }, [left, top, place.left, place.top, placement.x, placement.y]);

  const position = useAnimatedStyle(() => ({ transform: [{ translateX: left.get() }, { translateY: top.get() }] }));

  const grab = (event: GestureResponderEvent) => {
    const { identifier, pageX, pageY } = event.nativeEvent;
    drag.current = {
      touch: String(identifier),
      pageX,
      pageY,
      x: getItemX(placement.x, item.width, portrait),
      y: placement.y,
    };
    latest.current = { x: placement.x, y: placement.y };
    onSelect();
  };

  const follow = (event: GestureResponderEvent) => {
    const start = drag.current;
    const touch = start && getTouch(event, start.touch);
    if (!start || !touch) return;
    const x = start.x + (touch.pageX - start.pageX) / view.scale;
    const y = start.y + (touch.pageY - start.pageY) / view.scale;
    const next = keepInRoom(item, getSavedX(x, item.width, portrait), y);
    latest.current = next;
    const screen = toScreen(next.x, next.y);
    left.set(screen.left);
    top.set(screen.top);
  };

  const drop = () => {
    if (!drag.current) return;
    drag.current = null;
    const { x, y } = latest.current;
    if (x !== placement.x || y !== placement.y) onMove(x, y);
  };

  return (
    <Animated.View
      accessible
      accessibilityRole="button"
      accessibilityLabel={item.name}
      accessibilityHint="Drag to move"
      accessibilityState={{ selected }}
      accessibilityActions={[{ name: 'activate' }, ...MOVES.map(({ name, label }) => ({ name, label }))]}
      onAccessibilityAction={({ nativeEvent }) => {
        onSelect();
        const move = MOVES.find(({ name }) => name === nativeEvent.actionName);
        if (!move) return;
        const next = keepInRoom(item, placement.x + move.x, placement.y + move.y);
        onMove(next.x, next.y);
      }}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={grab}
      onResponderMove={follow}
      onResponderRelease={drop}
      onResponderTerminate={drop}
      style={[
        styles.item,
        {
          width: item.width * view.scale,
          height: item.height * view.scale,
          // The chosen item comes to the front, so it can be moved even if something covers it.
          zIndex: selected ? 5000 : getDepth(item, placement.y),
        },
        position,
      ]}
    >
      {selected && <Animated.View style={styles.ring} />}
      <ItemArt itemId={item.id} flipped={placement.flipped} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  item: { position: 'absolute', left: 0, top: 0 },
  ring: {
    position: 'absolute',
    left: -6,
    right: -6,
    top: -6,
    bottom: -6,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.primary,
    backgroundColor: 'rgba(255, 252, 245, 0.45)',
  },
});
