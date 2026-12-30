import { Pressable, StyleSheet } from 'react-native';

import { colors, fonts, radius, space } from '@/theme';

import { AppText } from './AppText';
import { useCompact } from './useLayout';

/** A small choice in a group. */
export function Chip({
  role,
  label,
  spoken = label,
  on,
  onPress,
}: {
  role: 'radio' | 'checkbox';
  label: string;
  spoken?: string;
  on: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={spoken}
      accessibilityState={{ checked: on }}
      hitSlop={compact ? { top: 3, bottom: 3 } : 0}
      onPress={onPress}
      style={[styles.chip, compact && styles.compact, on && styles.on]}
    >
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  compact: { height: 38, paddingHorizontal: space[3] },
  on: { borderColor: colors.textPrimary, backgroundColor: colors.selected },
  label: { fontFamily: fonts.bodyStrong },
});
