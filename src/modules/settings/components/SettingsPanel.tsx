import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, StyleSheet, Switch, View } from 'react-native';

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

  const openGallery = async () => {
    if (!(await save())) return;
    onClose();
    router.push('/gallery');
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
          {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}
          {/* For the Phase 1 art review. Remove before release. */}
          <Button variant="secondary" label="See every pose" onPress={() => void openGallery()} />
          <Button label="Done" onPress={() => void done()} />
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
    padding: space[8],
    gap: space[4],
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
  group: { gap: space[2] },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
