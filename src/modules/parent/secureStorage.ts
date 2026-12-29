import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'parent-pin';

/** The browser preview has no secure storage, so it uses the browser's own. */
const web = Platform.OS === 'web';

export async function readPinRecord(): Promise<string | null> {
  return web ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY);
}

export async function writePinRecord(value: string): Promise<void> {
  if (web) localStorage.setItem(KEY, value);
  else await SecureStore.setItemAsync(KEY, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
}
