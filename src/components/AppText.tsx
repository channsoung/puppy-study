import { Text, type TextProps } from 'react-native';

import { colors, maxFontScale, phoneMaxFontScale, phoneType, type } from '@/theme';

import { useCompact } from './useLayout';

interface AppTextProps extends TextProps {
  variant?: keyof typeof type;
  tone?: 'primary' | 'secondary';
}

export function AppText({ variant = 'body', tone = 'primary', style, maxFontSizeMultiplier, ...rest }: AppTextProps) {
  const compact = useCompact();
  const color = tone === 'primary' ? colors.textPrimary : colors.textSecondary;
  const isHeading = variant === 'display' || variant === 'h1' || variant === 'h2';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? (compact ? phoneMaxFontScale : maxFontScale)}
      {...rest}
      style={[(compact ? phoneType : type)[variant], { color }, style]}
    />
  );
}
