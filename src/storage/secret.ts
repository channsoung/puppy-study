import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** The browser preview has no secure storage, so it uses the browser's own. */
const web = Platform.OS === 'web';

export async function readSecret(key: string): Promise<string | null> {
  return web ? localStorage.getItem(key) : SecureStore.getItemAsync(key);
}

export async function writeSecret(key: string, value: string): Promise<void> {
  if (web) localStorage.setItem(key, value);
  else await SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
}

export async function deleteSecret(key: string): Promise<void> {
  if (web) localStorage.removeItem(key);
  else await SecureStore.deleteItemAsync(key);
}
