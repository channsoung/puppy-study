import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { AppText } from './AppText';
import { useLayout } from './useLayout';

/** A main screen. The title row stays in place, so nothing scrolls under the coins and level. */
export function ScreenScroll({ title, children }: PropsWithChildren<{ title: string }>) {
  const { content } = useLayout();
  const sides = { paddingLeft: content.left, paddingRight: content.right };
  return (
    <View style={[styles.root, { paddingTop: content.top }]}>
      <View style={[styles.title, sides]}>
        <AppText variant="h1">{title}</AppText>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.root}
        contentContainerStyle={[styles.content, sides, { paddingBottom: content.bottom }]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { height: 52, justifyContent: 'center' },
  content: { flexGrow: 1, gap: space[6], paddingTop: space[4] },
});
