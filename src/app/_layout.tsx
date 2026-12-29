import { Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { NunitoSans_600SemiBold, NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useFocusStore } from '@/modules/focus/store';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';
import { colors, space } from '@/theme';

void SplashScreen.preventAutoHideAsync();

async function loadSavedData() {
  // Settings come first, because the timer uses them for its notification.
  await useAppStore.getState().load();
  await useFocusStore.getState().load();
  await useRoomStore.getState().load();
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_800ExtraBold,
    Nunito_900Black,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });
  const appStatus = useAppStore((state) => state.status);
  const focusStatus = useFocusStore((state) => state.status);
  const roomStatus = useRoomStore((state) => state.status);
  const statuses = [appStatus, focusStatus, roomStatus];
  const loading = statuses.includes('loading');
  const broken = !loading && statuses.includes('error');

  // If a font fails, continue with the system font instead of blocking the app.
  const ready = (fontsLoaded || fontError !== null) && !loading;

  useEffect(() => {
    void loadSavedData();
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {broken ? (
        <View style={styles.error}>
          <AppText variant="h1">Something needs a grown-up</AppText>
          <AppText variant="bodyLg">Saved data could not be opened. Nothing has been deleted.</AppText>
          <Button label="Try again" onPress={() => void loadSavedData()} />
        </View>
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[10],
    backgroundColor: colors.background,
  },
});
