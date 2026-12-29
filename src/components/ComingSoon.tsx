import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { space } from '@/theme';

/** Stands in for a screen that a later phase will build. */
export function ComingSoon({ title, phase }: { title: string; phase: number }) {
  return (
    <View style={styles.root}>
      <AppText variant="h1">{title}</AppText>
      <AppText variant="bodyLg" tone="secondary">
        This screen arrives in Phase {phase}.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: space[10], gap: space[2] },
});
