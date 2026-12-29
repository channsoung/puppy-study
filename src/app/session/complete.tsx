import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { useFocusStore } from '@/modules/focus/store';
import { space } from '@/theme';

/** Phase 3 adds coins and level here. */
export default function SessionCompleteScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const session = useFocusStore((state) => state.session);
  const subjects = useFocusStore((state) => state.subjects);
  const closeResult = useFocusStore((state) => state.closeResult);
  // Keeps the result on screen while it closes.
  const [result] = useState(session);
  const [failed, setFailed] = useState(false);

  if (result?.status !== 'completed' && result?.status !== 'finished_early') return <Redirect href="/home" />;

  const subject = subjects.find(({ id }) => id === result.subjectId);
  const what = subject && subject.id !== 'other' ? ` ${subject.name.toLowerCase()}` : '';
  const minutes = `${result.creditedMinutes} ${result.creditedMinutes === 1 ? 'minute' : 'minutes'}`;

  const done = async () => {
    if (await closeResult()) router.replace('/home');
    else setFailed(true);
  };

  return (
    <View style={styles.root}>
      <PuppyAvatar activity="celebrating" size={Math.min(280, height * 0.36)} />
      <View>
        <AppText variant="display" style={styles.center}>
          {result.status === 'completed' ? 'Great work!' : 'Nice effort!'}
        </AppText>
        <AppText variant="bodyLg" style={[styles.center, styles.line]}>
          {failed ? "That didn't save. Please try again." : `You studied${what} for ${minutes}.`}
        </AppText>
      </View>
      <View style={styles.action}>
        <Button label="Continue" onPress={() => void done()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[6], padding: space[6], backgroundColor: '#FBEEC8' },
  center: { textAlign: 'center' },
  line: { fontSize: 20, lineHeight: 30 },
  action: { minWidth: 240 },
});
