import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors, fonts, maxFontScale, radius, space } from '@/theme';

export function NameField({ style, ...rest }: TextInputProps) {
  return (
    <TextInput
      autoCapitalize="words"
      autoComplete="off"
      autoCorrect={false}
      maxFontSizeMultiplier={maxFontScale}
      returnKeyType="done"
      selectionColor={colors.primaryEdge}
      {...rest}
      style={[styles.field, style]}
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
});
