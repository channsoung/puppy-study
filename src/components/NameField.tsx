import type { ComponentProps } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { colors, fonts, maxFontScale, phoneMaxFontScale, radius, space } from '@/theme';

import { useCompact } from './useLayout';

export function NameField({ style, ...rest }: ComponentProps<typeof TextInput>) {
  const compact = useCompact();
  return (
    <TextInput
      autoCapitalize="words"
      autoComplete="off"
      autoCorrect={false}
      maxFontSizeMultiplier={compact ? phoneMaxFontScale : maxFontScale}
      returnKeyType="done"
      selectionColor={colors.primaryEdge}
      {...rest}
      style={[styles.field, compact && styles.compact, style]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    height: 56,
    paddingHorizontal: space[5],
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    color: colors.textPrimary,
    fontFamily: fonts.bodyStrong,
    fontSize: 20,
  },
  // Below 16, iOS browsers zoom in while typing.
  compact: { height: 48, paddingHorizontal: space[4], fontSize: 16 },
});
