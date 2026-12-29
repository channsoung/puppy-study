import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { useLayout } from '@/components/useLayout';
import { colors, fonts, radius, smallControl, space } from '@/theme';

import type { Room } from '../rooms';

const ICONS = {
  bedroom: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10 M10 20 V14 H14 V20',
  garden:
    'M12 21 V11 M12 17 C8 17 6 15 6 12 C10 12 12 14 12 17 M12 15 C16 15 18 13 18 10 C14 10 12 12 12 15 M12 11 A3.5 3.5 0 1 0 12 4 A3.5 3.5 0 1 0 12 11',
  locked: 'M6 11 H18 V20 H6 Z M8.5 11 V8 A3.5 3.5 0 0 1 15.5 8 V11 M12 14.5 V16.5',
};

/** Goes to another room. A closed one can still be tapped, so Coco can say when it opens. */
export function RoomSwitch({ to, open, onPress }: { to: Room; open: boolean; onPress: () => void }) {
  const { compact, statusHeight } = useLayout();
  const icon = compact ? 20 : 26;
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={compact ? smallControl.phoneSlop : 0}
      accessibilityLabel={open ? `Go to the ${to.name.toLowerCase()}` : `${to.name}. Opens at level ${to.level}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { height: statusHeight },
        compact && styles.compact,
        pressed && styles.pressed,
      ]}
    >
      <Svg width={icon} height={icon} viewBox="0 0 24 24">
        <Path
          d={ICONS[open ? to.id : 'locked']}
          fill="none"
          stroke={colors.textPrimary}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <AppText style={styles.name}>{open ? to.name : `${to.name}: Level ${to.level}`}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  compact: { gap: space[1], paddingHorizontal: space[3] },
  pressed: { opacity: 0.8 },
  name: { fontFamily: fonts.bodyStrong },
});
