import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, fonts, radius, space } from '@/theme';

import { PIN_LENGTH } from '../pin';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Cancel', '0', 'Delete'] as const;

interface PinPadProps {
  line: string;
  disabled?: boolean;
  /** The dots clear once this finishes. */
  onEnter: (pin: string) => Promise<void> | void;
  onCancel: () => void;
}

export function PinPad({ line, disabled = false, onEnter, onCancel }: PinPadProps) {
  const [count, setCount] = useState(0);
  // Kept here as well, so quick taps never miss a digit.
  const typed = useRef('');

  const show = (pin: string) => {
    typed.current = pin;
    setCount(pin.length);
  };

  const press = async (key: (typeof KEYS)[number]) => {
    if (key === 'Cancel') return onCancel();
    if (disabled || typed.current.length === PIN_LENGTH) return;
    if (key === 'Delete') return show(typed.current.slice(0, -1));
    show(typed.current + key);
    if (typed.current.length < PIN_LENGTH) return;
    try {
      await onEnter(typed.current);
    } finally {
      show('');
    }
  };

  const compact = useCompact();
  return (
    <View style={styles.root}>
      <AppText variant="bodyLg" accessibilityLiveRegion="polite" style={styles.line}>
        {line}
      </AppText>
      <View accessible accessibilityLabel={`${count} of ${PIN_LENGTH} digits entered`} style={styles.dots}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <View key={index} style={[styles.dot, index < count && styles.filled]} />
        ))}
      </View>
      <View style={[styles.keys, compact && styles.keysCompact]}>
        {KEYS.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key === 'Delete' ? 'Delete last digit' : key}
            accessibilityState={{ disabled: disabled && key !== 'Cancel' }}
            onPress={() => void press(key)}
            style={({ pressed }) => [
              styles.key,
              compact && styles.keyCompact,
              pressed && styles.pressed,
              disabled && key !== 'Cancel' && styles.disabled,
            ]}
          >
            <AppText style={key.length === 1 ? [styles.digit, compact && styles.digitCompact] : styles.word}>
              {key}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: space[5] },
  line: { textAlign: 'center' },
  dots: { flexDirection: 'row', gap: space[4] },
  dot: { width: 22, height: 22, borderRadius: radius.full, borderWidth: 2.5, borderColor: colors.outline },
  filled: { backgroundColor: colors.outline },
  keys: { width: 88 * 3 + space[3] * 2, flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  key: {
    width: 88,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  keysCompact: { width: 76 * 3 + space[2] * 2, gap: space[2] },
  keyCompact: { width: 76, height: 56, borderRadius: radius.md },
  pressed: { backgroundColor: colors.selected },
  disabled: { opacity: 0.45 },
  digit: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 34 },
  digitCompact: { fontSize: 22, lineHeight: 28 },
  word: { fontFamily: fonts.bodyStrong },
});
