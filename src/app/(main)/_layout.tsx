import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MainNav } from '@/components/MainNav';
import { colors } from '@/theme';

/** Screens fill the display and the navigation floats above them. */
export default function MainLayout() {
  return (
    <View style={styles.root}>
      <Slot />
      <MainNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
