import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, radius, space, touchTarget } from '@/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', disabled = false }: ButtonProps) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="bodyLg">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget.primary,
    paddingHorizontal: space[8],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: touchTarget.phonePrimary, paddingHorizontal: space[5] },
  primary: { backgroundColor: colors.primary, borderBottomWidth: 4, borderColor: colors.primaryEdge },
  secondary: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.borderSubtle },
  // Scale instead of a darker fill, which would make the label hard to read.
  pressed: { transform: [{ scale: 0.97 }] },
  disabled: { backgroundColor: colors.disabled, borderColor: colors.disabled },
});
