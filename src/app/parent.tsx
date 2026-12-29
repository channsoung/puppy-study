import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { ParentGate } from '@/modules/parent/components/ParentGate';
import { ParentSettings } from '@/modules/parent/components/ParentSettings';
import { colors } from '@/theme';

/** One screen, so there is no separate address that skips the PIN. Leaving always locks it. */
export default function ParentScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<'locked' | 'open' | 'changing'>('locked');

  useEffect(() => {
    // Locks if the parent leaves the app and hands the iPad back.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') setStage((current) => (current === 'open' ? 'locked' : current));
    });
    return () => subscription.remove();
  }, []);

  const leave = () => router.replace('/home');

  return (
    <View style={styles.root}>
      {stage === 'open' ? (
        <ParentSettings onClose={leave} onChangePin={() => setStage('changing')} />
      ) : (
        <ParentGate
          key={stage}
          changing={stage === 'changing'}
          onOpen={() => setStage('open')}
          onCancel={stage === 'changing' ? () => setStage('open') : leave}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.surface } });
