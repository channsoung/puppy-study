import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import type { PuppyActivity } from '@/modules/companion/poses';
import { colors, fonts, space } from '@/theme';

import { Meadow } from './Meadow';

/** Words beside Coco in landscape, and below Coco in portrait. Moves up for the keyboard. */
export function IntroLayout({ activity, children }: PropsWithChildren<{ activity: PuppyActivity }>) {
  const { portrait, compact, safe } = useLayout();
  const { width, height } = useWindowDimensions();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.root, { flexDirection: portrait ? 'column-reverse' : 'row', paddingTop: safe.top }]}
    >
      <View
        style={
          portrait
            ? {
                paddingHorizontal: compact ? space[6] : 72,
                paddingTop: compact ? space[5] : space[8],
                paddingBottom: safe.bottom + (compact ? space[5] : space[12]),
                gap: compact ? space[4] : space[6],
              }
            : styles.wordsLandscape
        }
      >
        <View style={styles.brand}>
          <Logo size={compact ? 30 : 40} />
          <AppText style={[styles.brandName, compact && styles.brandCompact]}>Puppy Study</AppText>
        </View>
        {children}
      </View>
      <View style={portrait ? styles.artPortrait : styles.artLandscape}>
        <View style={[styles.arch, portrait ? { left: '16%', right: '16%' } : { left: '3%', right: '10%' }]}>
          <Meadow />
        </View>
        <View style={styles.coco}>
          <PuppyAvatar
            activity={activity}
            size={compact ? Math.min(width * 0.8, height * 0.36) : portrait ? 400 : 440}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  wordsLandscape: { flex: 1, justifyContent: 'center', paddingLeft: 88, paddingRight: space[6], gap: space[6] },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  brandName: { fontFamily: fonts.headingHeavy, fontSize: 26, lineHeight: 32 },
  brandCompact: { fontSize: 18, lineHeight: 24 },
  artLandscape: { width: '53%', overflow: 'hidden' },
  artPortrait: { flex: 1, overflow: 'hidden' },
  arch: {
    position: 'absolute',
    top: 72,
    bottom: 0,
    borderTopLeftRadius: 320,
    borderTopRightRadius: 320,
    overflow: 'hidden',
    backgroundColor: colors.wall,
  },
  coco: { position: 'absolute', left: 0, right: 0, bottom: space[12], alignItems: 'center' },
});
