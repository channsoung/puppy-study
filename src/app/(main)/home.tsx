import { ScrollView, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { CocoAnimationTest } from '@/modules/companion/components/CocoAnimationTest';
import { useAppStore } from '@/modules/settings/store';
import { colors, space } from '@/theme';

/** Phase 0 check screen. Phase 1 replaces it with Coco's room. */
export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const portrait = height > width;
  const profile = useAppStore((state) => state.profile);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);

  return (
    <ScrollView contentContainerStyle={[styles.root, { flexDirection: portrait ? 'column' : 'row' }]}>
      <CocoAnimationTest size={portrait ? 400 : 440} reducedMotion={settings.reducedMotion} />
      <Card style={styles.card}>
        <AppText variant="h1">Foundation check</AppText>
        <AppText>Tap {profile?.puppyName ?? 'Coco'} to see a head tilt.</AppText>
        <View style={styles.row}>
          <AppText variant="bodyLg">Less movement</AppText>
          <Switch
            accessibilityLabel="Less movement"
            value={settings.reducedMotion}
            onValueChange={(reducedMotion) => void updateSettings({ reducedMotion })}
            trackColor={{ true: colors.success, false: colors.disabled }}
          />
        </View>
        <AppText tone="secondary">
          Saved data created: {profile ? new Date(profile.createdAt).toLocaleString() : 'not available'}
        </AppText>
        <AppText tone="secondary">
          After updating the app, this date and the switch above should not change.
        </AppText>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space[10], padding: space[8] },
  card: { width: 360 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
