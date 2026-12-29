import { Text, type TextProps } from 'react-native';

import { colors, type } from '@/theme';

interface AppTextProps extends TextProps {
  variant?: keyof typeof type;
  tone?: 'primary' | 'secondary';
}

export function AppText({ variant = 'body', tone = 'primary', style, ...rest }: AppTextProps) {
  const color = tone === 'primary' ? colors.textPrimary : colors.textSecondary;
  const isHeading = variant === 'display' || variant === 'h1' || variant === 'h2';
  return (
    <Text accessibilityRole={isHeading ? 'header' : undefined} {...rest} style={[type[variant], { color }, style]} />
  );
}
