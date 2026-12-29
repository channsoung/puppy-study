import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useBack } from '@/components/useBack';
import { ParentGate } from '@/modules/parent/components/ParentGate';
import { ParentSettings } from '@/modules/parent/components/ParentSettings';
import { isInSystemScreen } from '@/modules/systemScreen';
import { colors } from '@/theme';

/** One screen, so there is no separate address that skips the PIN. Leaving always locks it. */
export default function ParentScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<'locked' | 'open' | 'changing'>('locked');

  useEffect(() => {
    // Locks if the parent leaves the app and hands the iPad back.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background' && !isInSystemScreen())
        setStage((current) => (current === 'open' ? 'locked' : current));
    });
    return () => subscription.remove();
  }, []);

  const leave = () => router.replace('/home');
  const cancel = stage === 'changing' ? () => setStage('open') : leave;
  useBack(cancel);

  return (
    <View style={styles.root}>
      {stage === 'open' ? (
        // Keeps the box being typed in above the keyboard. iOS does this by itself.
        <KeyboardAvoidingView enabled={Platform.OS === 'android'} behavior="padding" style={styles.root}>
          <ParentSettings onClose={leave} onChangePin={() => setStage('changing')} />
        </KeyboardAvoidingView>
      ) : (
        <ParentGate key={stage} changing={stage === 'changing'} onOpen={() => setStage('open')} onCancel={cancel} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.surface } });
