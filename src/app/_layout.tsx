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
import { useAppStore } from '@/modules/settings/store';
import { colors, space } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_800ExtraBold,
    Nunito_900Black,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });
  const status = useAppStore((state) => state.status);
  const load = useAppStore((state) => state.load);

  // If a font fails, continue with the system font instead of blocking the app.
  const ready = (fontsLoaded || fontError !== null) && status !== 'loading';

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {status === 'error' ? (
        <View style={styles.error}>
          <AppText variant="h1">Something needs a grown-up</AppText>
          <AppText variant="bodyLg">Saved data could not be opened. Nothing has been deleted.</AppText>
          <Button label="Try again" onPress={() => void load()} />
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
