import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, radius, space } from '@/theme';

export function SpeechBubble({ text }: { text: string }) {
  const compact = useCompact();
  return (
    <View accessibilityLiveRegion="polite" style={[styles.bubble, compact && styles.compact]}>
      <AppText variant="bodyLg" style={styles.text}>
        {text}
      </AppText>
      <Svg width={26} height={15} viewBox="0 0 26 15" style={styles.pointer}>
        <Path
          d="M1 0 C6 4 10 9 12 14 C15 9 20 4 25 0"
          fill={colors.surfaceElevated}
          stroke={colors.borderSubtle}
          strokeWidth={1.5}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: 340,
    paddingVertical: space[3],
    paddingHorizontal: space[6],
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
  },
  compact: { maxWidth: 260, paddingVertical: space[2], paddingHorizontal: space[4] },
  text: { textAlign: 'center' },
  pointer: { position: 'absolute', bottom: -14, alignSelf: 'center' },
});
