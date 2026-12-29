import type { PropsWithChildren } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { colors, radius, space } from '@/theme';

import { useCompact } from './useLayout';

/** A question over the screen. Closing it always means the safe answer. */
export function Dialog({
  onClose,
  maxWidth = 520,
  children,
}: PropsWithChildren<{ onClose: () => void; maxWidth?: number }>) {
  const compact = useCompact();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={[styles.panel, { maxWidth }, compact && styles.panelCompact]}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(81, 65, 55, 0.45)' },
  panel: {
    width: '90%',
    padding: space[8],
    gap: space[4],
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
  panelCompact: { maxWidth: 360, padding: space[5], gap: space[3], borderRadius: radius.xl },
});
