import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { colors, radius, space } from '@/theme';

interface FinishEarlyDialogProps {
  minutes: number;
  puppyName: string;
  onKeepGoing: () => void;
  onFinish: () => void;
}

export function FinishEarlyDialog({ minutes, puppyName, onKeepGoing, onFinish }: FinishEarlyDialogProps) {
  const line =
    minutes === 0
      ? `${puppyName} is happy you came. You can start again any time.`
      : `Your ${minutes === 1 ? '1 minute still counts' : `${minutes} minutes still count`}.`;

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={onKeepGoing}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.panel}>
          <AppText variant="h1" style={styles.center}>
            Stop here for now?
          </AppText>
          <AppText variant="bodyLg" style={styles.center}>
            {line}
          </AppText>
          <Button label="Keep going" onPress={onKeepGoing} />
          <Button variant="secondary" label="Yes, finish" onPress={onFinish} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(81, 65, 55, 0.45)' },
  panel: {
    width: '90%',
    maxWidth: 460,
    padding: space[8],
    gap: space[4],
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
  center: { textAlign: 'center' },
});
