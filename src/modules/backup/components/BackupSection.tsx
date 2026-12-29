import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useFocusStore } from '@/modules/focus/store';
import { colors, radius, space } from '@/theme';

import { applyBackup, chooseBackup, saveBackup } from '../actions';
import { summarize, type Backup } from '../backup';

export function BackupSection() {
  const studying = useFocusStore(({ session }) => session?.status === 'running' || session?.status === 'paused');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [chosen, setChosen] = useState<Backup | null>(null);

  const run = async (action: () => Promise<string>, failure: string) => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      setMessage(await action());
    } catch (error) {
      console.error(failure, error);
      setMessage(failure);
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      await saveBackup();
      return '';
    }, 'The backup could not be made. Please try again.');

  const choose = () =>
    run(async () => {
      const result = await chooseBackup();
      if (result === null) return '';
      if (result.ok) {
        setChosen(result.backup);
        return '';
      }
      return result.reason === 'newer'
        ? 'This backup is from a newer version of Puppy Study. Update the app first.'
        : "This file isn't a Puppy Study backup, or it is damaged.";
    }, 'That file could not be opened.');

  const restore = (backup: Backup) => {
    setChosen(null);
    return run(async () => {
      await applyBackup(backup);
      return 'The backup is restored.';
    }, 'The backup could not be restored. Nothing on this device was changed.');
  };

  return (
    <View style={styles.section}>
      <AppText variant="h2">Backup</AppText>
      <AppText tone="secondary">
        Deleting the app deletes everything in it. Choose &quot;Save to Files&quot;, and pick iCloud Drive to keep a
        copy off this device.
      </AppText>
      <View style={styles.buttons}>
        <Button label="Save a backup" disabled={busy} onPress={() => void save()} />
        <Button
          variant="secondary"
          label="Restore a backup"
          disabled={busy || studying}
          onPress={() => void choose()}
        />
      </View>
      {studying && <AppText>Finish the study session before restoring.</AppText>}
      {message !== '' && <AppText accessibilityLiveRegion="polite">{message}</AppText>}
      {chosen && (
        <ConfirmRestore backup={chosen} onCancel={() => setChosen(null)} onRestore={() => void restore(chosen)} />
      )}
    </View>
  );
}

export function ConfirmRestore({
  backup,
  onCancel,
  onRestore,
}: {
  backup: Backup;
  onCancel: () => void;
  onRestore: () => void;
}) {
  const { createdAt, puppyName, minutes, coins } = summarize(backup);
  const made = new Date(createdAt).toLocaleDateString('en-US', { dateStyle: 'long' });
  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.panel}>
          <AppText variant="h1">Restore this backup?</AppText>
          <AppText variant="bodyLg">
            Made on {made}, with {puppyName}, {minutes} study minutes, and {coins} coins.
          </AppText>
          <AppText>
            It replaces everything in the app now, and that can&apos;t be undone. To keep what is here, save a backup of
            it first. Your PIN stays the same.
          </AppText>
          <Button label="Keep what's here" onPress={onCancel} />
          <Button variant="secondary" label="Replace and restore" onPress={onRestore} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(81, 65, 55, 0.45)' },
  panel: {
    width: '90%',
    maxWidth: 520,
    padding: space[8],
    gap: space[4],
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
});
