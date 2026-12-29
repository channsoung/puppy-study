import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useCompact } from '@/components/useLayout';
import { IntroLayout } from '@/modules/onboarding/IntroLayout';

export default function WelcomeScreen() {
  const router = useRouter();
  const compact = useCompact();
  return (
    <IntroLayout activity="happy">
      <AppText variant="display" style={[styles.title, compact && styles.titleCompact]}>
        A puppy to study with
      </AppText>
      <AppText variant="bodyLg" style={!compact && styles.intro}>
        Coco sits beside you while you read, write and count. Every little bit helps the room grow.
      </AppText>
      <View style={compact ? undefined : styles.action}>
        <Button label="Let's begin" onPress={() => router.replace('/onboarding/setup')} />
      </View>
    </IntroLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 54, lineHeight: 58, maxWidth: 400 },
  titleCompact: { fontSize: 32, lineHeight: 37 },
  intro: { fontSize: 20, lineHeight: 29, maxWidth: 400 },
  action: { alignSelf: 'flex-start', minWidth: 220 },
});
