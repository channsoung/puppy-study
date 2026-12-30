import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import type { CardText } from '@/database/repositories/cards';
import { useLessMovement } from '@/modules/settings/store';
import { colors, fonts, radius, space } from '@/theme';

const HALF_MS = 130;

/** Short words are large, and a full sentence still fits. */
function getSize(text: string, compact: boolean) {
  const size = text.length <= 10 ? 60 : text.length <= 30 ? 40 : 28;
  return compact ? Math.round(size * 0.72) : size;
}

/** Turns over when "showBack" changes. Tapping it is the same as "Show the answer". */
export function FlipCard({ card, showBack, onTap }: { card: CardText; showBack: boolean; onTap: () => void }) {
  const compact = useCompact();
  const still = useLessMovement();
  const width = useSharedValue(1);
  /** Changes halfway, while the card is seen from its edge. */
  const [backUp, setBackUp] = useState(false);

  useEffect(() => {
    if (still || showBack === backUp) return;
    width.value = withTiming(0, { duration: HALF_MS });
    const timer = setTimeout(() => {
      setBackUp(showBack);
      width.value = withTiming(1, { duration: HALF_MS });
    }, HALF_MS);
    return () => clearTimeout(timer);
  }, [showBack, backUp, still, width]);

  const turning = useAnimatedStyle(() => ({ transform: [{ scaleX: width.value }] }));
  const back = still ? showBack : backUp;
  const text = back ? card.back : card.front;
  const size = getSize(text, compact);

  return (
    <Animated.View style={[styles.holder, !still && turning]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${back ? 'Answer' : 'Card'}: ${text}`}
        accessibilityHint={showBack ? undefined : 'Shows the answer'}
        accessibilityLiveRegion="polite"
        disabled={showBack}
        onPress={onTap}
        style={[styles.card, compact && styles.compact, back && styles.back]}
      >
        {back && (
          <AppText variant="bodyLg" tone="secondary" style={styles.question}>
            {card.front}
          </AppText>
        )}
        <AppText style={[styles.text, { fontSize: size, lineHeight: Math.round(size * 1.25) }]}>{text}</AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  holder: { width: '100%', maxWidth: 620, flexGrow: 1, flexShrink: 1, maxHeight: 380 },
  card: {
    flex: 1,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
    padding: space[8],
    borderRadius: radius.xxl,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  compact: { padding: space[5], borderRadius: radius.xl },
  back: { backgroundColor: '#FBEBBF', borderColor: '#EBD9A6' },
  question: { textAlign: 'center' },
  text: { fontFamily: fonts.headingHeavy, textAlign: 'center' },
});
