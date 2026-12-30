import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';

interface FinishEarlyDialogProps {
  minutes: number;
  /** A stopwatch is finished, never stopped early. */
  stopwatch: boolean;
  puppyName: string;
  onKeepGoing: () => void;
  onFinish: () => void;
}

export function FinishEarlyDialog({ minutes, stopwatch, puppyName, onKeepGoing, onFinish }: FinishEarlyDialogProps) {
  const line =
    minutes === 0
      ? `${puppyName} is happy you came. You can start again any time.`
      : stopwatch
        ? `You studied for ${minutes === 1 ? '1 minute' : `${minutes} minutes`}.`
        : `Your ${minutes === 1 ? '1 minute still counts' : `${minutes} minutes still count`}.`;

  return (
    <Dialog onClose={onKeepGoing} maxWidth={460}>
      <AppText variant="h1" style={styles.center}>
        {stopwatch ? 'All done?' : 'Stop here for now?'}
      </AppText>
      <AppText variant="bodyLg" style={styles.center}>
        {line}
      </AppText>
      <Button label="Keep going" onPress={onKeepGoing} />
      <Button variant="secondary" label="Yes, finish" onPress={onFinish} />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
