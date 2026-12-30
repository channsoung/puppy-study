import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Dialog } from '@/components/Dialog';
import { SmallButton } from '@/components/SmallButton';
import { useAppStore } from '@/modules/settings/store';
import { space } from '@/theme';

import { setStudySound } from '../sounds';
import { STUDY_SOUNDS } from '../studySounds';

/** Plays the chosen sound while the timer runs and the app is open. The choice is remembered. */
export function StudySoundButton({ running }: { running: boolean }) {
  const chosen = useAppStore((state) => state.settings.studySound);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const [open, setOpen] = useState(false);
  const name = STUDY_SOUNDS.find(({ id }) => id === chosen)?.name ?? 'Off';

  useEffect(() => {
    if (!running) return;
    void setStudySound(chosen);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void setStudySound(chosen);
    });
    return () => {
      subscription.remove();
      void setStudySound('off');
    };
  }, [running, chosen]);

  return (
    <>
      <SmallButton label={`Sound: ${name}`} onPress={() => setOpen(true)} />
      {open && (
        <Dialog onClose={() => setOpen(false)} maxWidth={460}>
          <AppText variant="h1" style={styles.center}>
            Study sound
          </AppText>
          <View accessibilityRole="radiogroup" accessibilityLabel="Study sound" style={styles.choices}>
            {STUDY_SOUNDS.map(({ id, name: label }) => (
              <Chip
                key={id}
                role="radio"
                label={label}
                on={id === chosen}
                onPress={() => void updateSettings({ studySound: id })}
              />
            ))}
          </View>
          <Button label="Done" onPress={() => setOpen(false)} />
        </Dialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] },
});
