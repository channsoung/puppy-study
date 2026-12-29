import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';
import { colors, radius, space } from '@/theme';

export default function FirstRoomScreen() {
  const router = useRouter();
  const { portrait, compact, safe } = useLayout();
  const name = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const finishOnboarding = useAppStore((state) => state.finishOnboarding);
  const [failed, setFailed] = useState(false);

  const enter = async () => {
    if (await finishOnboarding()) router.replace('/home');
    else setFailed(true);
  };

  const placements = useRoomStore((state) => state.layouts.bedroom);

  return (
    <View style={styles.root}>
      <RoomScene activity="happy" placements={placements} speech="You're here! Come in." />
      <View style={[styles.wrap, { bottom: safe.bottom + (portrait && !compact ? 110 : space[5]) }]}>
        <View style={[styles.card, compact && styles.cardCompact]}>
          <View style={!compact && styles.words}>
            <AppText variant="h2" style={!compact && styles.title}>
              Welcome to {name}&apos;s room
            </AppText>
            <AppText>{failed ? "That didn't save. Please try again." : 'This is your cozy place to study.'}</AppText>
          </View>
          <Button label="Enter my room" onPress={() => void enter()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  wrap: { position: 'absolute', left: space[5], right: space[5], alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: 700,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[6],
    paddingVertical: space[4],
    paddingLeft: space[8],
    paddingRight: space[5],
    borderRadius: radius.xxl,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  cardCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.xl,
  },
  words: { flex: 1 },
  title: { fontSize: 26, lineHeight: 32 },
});
