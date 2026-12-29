import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { activities } from '@/modules/companion/poses';
import { colors, space } from '@/theme';

/** Coco's reference sheet, used to approve the artwork. Remove its entry point before release. */
export default function GalleryScreen() {
  const router = useRouter();
  const { safe } = useLayout();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: safe.top + space[6], paddingBottom: safe.bottom + space[8] }]}
    >
      <View style={styles.header}>
        <AppText variant="h1">Every pose</AppText>
        <Button variant="secondary" label="Back to the room" onPress={() => router.dismissTo('/home')} />
      </View>
      <View style={styles.grid}>
        {activities.map((activity) => (
          <Card key={activity} style={styles.card}>
            <PuppyAvatar activity={activity} size={240} onPet={() => {}} />
            <AppText variant="h2">{activity[0]?.toUpperCase() + activity.slice(1)}</AppText>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space[8], gap: space[6] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[5] },
  card: { width: 300, alignItems: 'center', gap: space[4], overflow: 'hidden' },
});
