import { StyleSheet, View } from 'react-native';

import { colors, space } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

/** Fills the screen when the app cannot continue. */
export function ProblemScreen({ line, onRetry }: { line: string; onRetry: () => void }) {
  return (
    <View style={styles.root}>
      <AppText variant="h1">Something needs a grown-up</AppText>
      <AppText variant="bodyLg" style={styles.line}>
        {line}
      </AppText>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[10],
    backgroundColor: colors.background,
  },
  line: { textAlign: 'center' },
});
