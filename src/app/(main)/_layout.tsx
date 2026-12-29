import { Slot } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MainNav } from '@/components/MainNav';
import { colors } from '@/theme';

export default function MainLayout() {
  const { width, height } = useWindowDimensions();
  const portrait = height > width;

  return (
    <SafeAreaView style={[styles.root, { flexDirection: portrait ? 'column-reverse' : 'row' }]}>
      <MainNav portrait={portrait} />
      <View style={styles.content}>
        <Slot />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
});
