import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, radius, space } from '@/theme';

import { useCompact } from './useLayout';

interface ChoiceTileProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  height: number;
  background: string;
  disabled?: boolean;
  /** Outline when not selected. */
  outline?: string;
}

/** One option in a group. Selection shows as a dark outline and a check mark, never color alone. */
export function ChoiceTile({
  label,
  selected,
  onPress,
  height,
  background,
  outline = 'transparent',
  disabled = false,
  children,
}: PropsWithChildren<ChoiceTileProps>) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        compact && styles.tileCompact,
        { height, backgroundColor: background, borderColor: selected ? colors.textPrimary : outline },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {children}
      {selected && (
        <View style={[styles.check, compact && styles.checkCompact]}>
          <Svg width={compact ? 18 : 26} height={compact ? 18 : 26} viewBox="0 0 28 28">
            <Circle cx={14} cy={14} r={13} fill={colors.textPrimary} />
            <Path
              d="M8 14.5 l4 4 8 -9"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: radius.xl,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
  tileCompact: { borderRadius: radius.lg, borderWidth: 2.5, gap: space[1] },
  pressed: { transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  check: { position: 'absolute', top: 8, right: 8 },
  checkCompact: { top: 4, right: 4 },
});
