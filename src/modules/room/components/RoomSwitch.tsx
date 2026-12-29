import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { colors, fonts, radius, space } from '@/theme';

import type { Room } from '../rooms';

const ICONS = {
  bedroom: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10 M10 20 V14 H14 V20',
  garden:
    'M12 21 V11 M12 17 C8 17 6 15 6 12 C10 12 12 14 12 17 M12 15 C16 15 18 13 18 10 C14 10 12 12 12 15 M12 11 A3.5 3.5 0 1 0 12 4 A3.5 3.5 0 1 0 12 11',
  locked: 'M6 11 H18 V20 H6 Z M8.5 11 V8 A3.5 3.5 0 0 1 15.5 8 V11 M12 14.5 V16.5',
};

/** Goes to another room. A closed one can still be tapped, so Coco can say when it opens. */
export function RoomSwitch({ to, open, onPress }: { to: Room; open: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? `Go to the ${to.name.toLowerCase()}` : `${to.name}. Opens at level ${to.level}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <Svg width={26} height={26} viewBox="0 0 24 24">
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
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  name: { fontFamily: fonts.bodyStrong },
});
