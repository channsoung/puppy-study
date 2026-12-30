import { StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { Dialog } from './Dialog';

export function RemoveDialog({ line, onKeep, onRemove }: { line: string; onKeep: () => void; onRemove: () => void }) {
  return (
    <Dialog onClose={onKeep} maxWidth={460}>
      <AppText variant="h1" style={styles.center}>
        Remove this?
      </AppText>
      <AppText variant="bodyLg" style={styles.center}>
        {line}
      </AppText>
      <Button label="Keep it" onPress={onKeep} />
      <Button variant="secondary" label="Yes, remove" onPress={onRemove} />
    </Dialog>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
