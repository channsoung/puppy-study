import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useLayout } from '@/components/useLayout';
import { space } from '@/theme';

/** Stands in for a screen that a later phase will build. */
export function ComingSoon({ title, phase }: { title: string; phase: number }) {
  const { content } = useLayout();
  return (
    <View
      style={[
        styles.root,
        { paddingTop: content.top, paddingRight: content.right, paddingBottom: content.bottom, paddingLeft: content.left },
      ]}
    >
      <AppText variant="h1">{title}</AppText>
      <AppText variant="bodyLg" tone="secondary">
        This screen arrives in Phase {phase}.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: space[2] },
});
