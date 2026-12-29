import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MainNav } from '@/components/MainNav';
import { StatusBar } from '@/components/StatusBar';
import { useFreshDay } from '@/modules/rewards/store';
import { colors } from '@/theme';

/** Screens fill the display and the navigation floats above them. */
export default function MainLayout() {
  useFreshDay();
  return (
    <View style={styles.root}>
      <Slot />
      <MainNav />
      <StatusBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
