import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { colors, radius, space } from '@/theme';

interface SetupLayoutProps {
  title: string;
  /** Counted from 0. */
  step: number;
  steps: number;
  /** Draws Coco's room in the space that is left. */
  picture: (size: { width: number; height: number }) => ReactNode;
  nextLabel: string;
  nextDisabled?: boolean;
  onNext: () => void;
  onBack?: () => void;
}

/** One setup step: a live picture, choices that scroll, and buttons that stay in reach. */
export function SetupLayout(props: PropsWithChildren<SetupLayoutProps>) {
  const { title, step, steps, picture, nextLabel, nextDisabled, onNext, onBack, children } = props;
  const { portrait, compact, safe } = useLayout();
  const { width, height } = useWindowDimensions();
  const size = portrait
    ? { width, height: Math.round(height * (compact ? 0.36 : 0.42)) }
    : { width: Math.round(width * 0.46), height };
  const edge = compact ? space[5] : space[10];

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.root, { flexDirection: portrait ? 'column' : 'row' }]}>
      {/* Gives way to the keyboard, so the words being typed stay in view. */}
      <View style={[styles.picture, portrait && styles.shrinks]}>{picture(size)}</View>
      <View style={[styles.side, { paddingTop: portrait ? space[4] : safe.top + space[8] }]}>
        <View
          accessible
          accessibilityLabel={`Step ${step + 1} of ${steps}`}
          style={[styles.dots, { paddingHorizontal: edge }]}
        >
          {Array.from({ length: steps }, (_, index) => (
            <View key={index} style={[styles.dot, index <= step && styles.dotOn]} />
          ))}
        </View>
        <ScrollView
          key={step}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingHorizontal: edge }]}
        >
          <AppText variant="h1" style={compact && styles.titleCompact}>
            {title}
          </AppText>
          {children}
        </ScrollView>
        <View style={[styles.buttons, { paddingHorizontal: edge, paddingBottom: Math.max(safe.bottom, space[5]) }]}>
          {onBack && <Button variant="secondary" label="Back" onPress={onBack} />}
          <View style={styles.next}>
            <Button label={nextLabel} disabled={nextDisabled} onPress={onNext} />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  picture: { overflow: 'hidden' },
  shrinks: { flexShrink: 1 },
  side: { flex: 1, gap: space[3] },
  dots: { flexDirection: 'row', gap: space[2] },
  dot: { flex: 1, maxWidth: 56, height: 8, borderRadius: radius.full, backgroundColor: colors.borderSubtle },
  dotOn: { backgroundColor: colors.primary },
  scroll: { flex: 1 },
  content: { gap: space[4], paddingVertical: space[3] },
  titleCompact: { fontSize: 28, lineHeight: 34 },
  buttons: { flexDirection: 'row', gap: space[3], paddingTop: space[2] },
  next: { flex: 1 },
});
