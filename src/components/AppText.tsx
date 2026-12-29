import { Text, type TextProps } from 'react-native';

import { colors, maxFontScale, type } from '@/theme';

interface AppTextProps extends TextProps {
  variant?: keyof typeof type;
  tone?: 'primary' | 'secondary';
}

export function AppText({ variant = 'body', tone = 'primary', style, maxFontSizeMultiplier, ...rest }: AppTextProps) {
  const color = tone === 'primary' ? colors.textPrimary : colors.textSecondary;
  const isHeading = variant === 'display' || variant === 'h1' || variant === 'h2';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? maxFontScale}
      {...rest}
      style={[type[variant], { color }, style]}
    />
  );
}
