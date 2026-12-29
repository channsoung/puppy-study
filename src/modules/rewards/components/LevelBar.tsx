import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, fonts, radius, space } from '@/theme';

import { getLevel, POINTS_PER_LEVEL } from '../rules';

export function LevelBar({ totalXp, style }: { totalXp: number; style?: StyleProp<ViewStyle> }) {
  const { level, points } = getLevel(totalXp);
  return (
    <View
      accessible
      accessibilityLabel={`Level ${level}. ${points} of ${POINTS_PER_LEVEL} points to the next level`}
      style={[styles.row, style]}
    >
      <AppText style={styles.label}>Level {level}</AppText>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${(points / POINTS_PER_LEVEL) * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  label: { fontFamily: fonts.bodyStrong },
  track: { flex: 1, height: 12, borderRadius: radius.full, backgroundColor: colors.borderSubtle, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: '#9DB489' },
});
