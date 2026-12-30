import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, fonts, radius, smallControl } from '@/theme';

/** A round plus or minus button. */
export function Step({
  sign,
  label,
  disabled,
  onPress,
}: {
  sign: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={compact ? smallControl.phoneSlop : 0}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        compact && styles.stepCompact,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText style={styles.sign}>{sign}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  step: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  stepCompact: { width: 40, height: 40 },
  sign: { fontFamily: fonts.bodyStrong, fontSize: 24, lineHeight: 30 },
  pressed: { backgroundColor: colors.selected },
  disabled: { opacity: 0.4 },
});
