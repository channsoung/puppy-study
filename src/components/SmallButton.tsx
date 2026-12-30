import { Pressable, StyleSheet } from 'react-native';

import { colors, fonts, radius, space } from '@/theme';

import { AppText } from './AppText';
import { useCompact } from './useLayout';

/** For actions on one thing in a list. "about" tells a screen reader which one. */
export function SmallButton({
  label,
  about,
  disabled = false,
  onPress,
}: {
  label: string;
  about?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={about ? `${label}: ${about}` : label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={compact ? 4 : 0}
      onPress={onPress}
      style={[styles.button, compact && styles.compact, disabled && styles.off]}
    >
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  compact: { height: 36, paddingHorizontal: space[3], borderWidth: 1.5 },
  label: { fontFamily: fonts.bodyStrong },
  off: { opacity: 0.4 },
});
