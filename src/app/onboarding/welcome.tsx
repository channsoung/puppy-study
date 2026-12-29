import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { IntroLayout } from '@/modules/onboarding/IntroLayout';

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <IntroLayout activity="happy">
      <AppText variant="display" style={styles.title}>
        A puppy to study with
      </AppText>
      <AppText variant="bodyLg" style={styles.intro}>
        Coco sits beside you while you read, write and count. Every little bit helps the room grow.
      </AppText>
      <View style={styles.action}>
        <Button label="Let's begin" onPress={() => router.replace('/onboarding/puppy-name')} />
      </View>
    </IntroLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 54, lineHeight: 58, maxWidth: 400 },
  intro: { fontSize: 20, lineHeight: 29, maxWidth: 400 },
  action: { alignSelf: 'flex-start', minWidth: 220 },
});
