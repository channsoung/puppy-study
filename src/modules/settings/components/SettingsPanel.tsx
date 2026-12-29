import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { cleanPuppyName, MAX_NAME_LENGTH } from '@/modules/companion/name';
import { colors, radius, space } from '@/theme';

import { useAppStore } from '../store';

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const savedName = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const renamePuppy = useAppStore((state) => state.renamePuppy);
  const lessMovement = useAppStore((state) => state.settings.reducedMotion);
  const sound = useAppStore((state) => state.settings.soundEnabled);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const [name, setName] = useState(savedName);
  const [failed, setFailed] = useState(false);

  /** An empty name keeps the old one. */
  const save = async () => {
    const next = cleanPuppyName(name);
    if (next === null || next === savedName) return true;
    const saved = await renamePuppy(next);
    setFailed(!saved);
    return saved;
  };

  const done = async () => {
    if (await save()) onClose();
  };

  const goTo = async (path: '/gallery' | '/parent') => {
    if (!(await save())) return;
    onClose();
    router.push(path);
  };

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={() => void done()}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.panel}>
          {/* Scrolls when the keyboard leaves too little room. */}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <AppText variant="h1">Settings</AppText>
            <View style={styles.group}>
              <AppText variant="bodyLg">Puppy&apos;s name</AppText>
              <NameField
                accessibilityLabel="Puppy's name"
                value={name}
                onChangeText={setName}
                maxLength={MAX_NAME_LENGTH}
              />
            </View>
            <View style={styles.row}>
              <AppText variant="bodyLg">Less movement</AppText>
              <Switch
                accessibilityLabel="Less movement"
                value={lessMovement}
                onValueChange={(reducedMotion) => void updateSettings({ reducedMotion })}
                trackColor={{ true: colors.success, false: colors.disabled }}
              />
            </View>
            <View style={styles.row}>
              <AppText variant="bodyLg">Sound</AppText>
              <Switch
                accessibilityLabel="Sound"
                value={sound}
                onValueChange={(soundEnabled) => void updateSettings({ soundEnabled })}
                trackColor={{ true: colors.success, false: colors.disabled }}
              />
            </View>
            {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}
            <Button variant="secondary" label="Parent Zone" onPress={() => void goTo('/parent')} />
            {/* For checking artwork. It is not in the installed app. */}
            {__DEV__ && <Button variant="secondary" label="See every pose" onPress={() => void goTo('/gallery')} />}
            <Button label="Done" onPress={() => void done()} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(81, 65, 55, 0.45)' },
  panel: {
    width: '90%',
    maxWidth: 520,
    maxHeight: '94%',
    overflow: 'hidden',
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
  content: { padding: space[8], gap: space[4] },
  group: { gap: space[2] },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
