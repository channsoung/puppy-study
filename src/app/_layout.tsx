import { Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { NunitoSans_600SemiBold, NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProblemScreen } from '@/components/ProblemScreen';
import { loadSavedData } from '@/modules/loadSavedData';
import { useSync } from '@/modules/sync/useSync';
import { useFocusStore } from '@/modules/focus/store';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

/** Shown instead of a blank screen if a screen crashes. Saved data is not touched. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('A screen crashed', error);
    void SplashScreen.hideAsync();
  }, [error]);
  return <ProblemScreen line="This screen stopped working. Your study time is safe." onRetry={() => void retry()} />;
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

  useSync(ready && !broken);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {broken ? (
        <ProblemScreen
          line="Saved data could not be opened. Nothing has been deleted."
          onRetry={() => void loadSavedData()}
        />
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      )}
    </SafeAreaProvider>
  );
}
