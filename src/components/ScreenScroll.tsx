import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { AppText } from './AppText';
import { useLayout } from './useLayout';

interface ScreenScrollProps {
  title: string;
  /** Stays in place while the rest scrolls: on the left in landscape, and above in portrait. */
  aside?: ReactNode;
}

/** A main screen. The title row stays in place, so nothing scrolls under the coins and level. */
export function ScreenScroll({ title, aside, children }: PropsWithChildren<ScreenScrollProps>) {
  const { content, compact, portrait, statusHeight } = useLayout();
  const sides = { paddingLeft: content.left, paddingRight: content.right };
  const beside = aside !== undefined && !portrait;
  return (
    // An iPhone has no room for the title beside the coins, so it goes below them.
    <View style={[styles.root, { paddingTop: content.top + (compact ? statusHeight + space[1] : 0) }]}>
      <View style={[styles.title, compact && styles.titleCompact, sides]}>
        <AppText variant="h1">{title}</AppText>
      </View>
      <View style={[styles.root, beside && styles.row]}>
        {aside !== undefined && (
          <View
            style={
              beside
                ? [styles.beside, { paddingLeft: content.left, paddingBottom: content.bottom }]
                : [styles.above, sides]
            }
          >
            {aside}
          </View>
        )}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={styles.root}
          contentContainerStyle={[
            styles.content,
            compact && styles.contentCompact,
            sides,
            beside && styles.contentBeside,
            { paddingBottom: content.bottom },
          ]}
        >
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flexDirection: 'row' },
  title: { height: 52, justifyContent: 'center' },
  titleCompact: { height: 40 },
  beside: { paddingTop: space[4] },
  above: { paddingTop: space[2] },
  content: { flexGrow: 1, gap: space[6], paddingTop: space[4] },
  contentCompact: { gap: space[5], paddingTop: space[2] },
  contentBeside: { paddingLeft: space[6] },
});
