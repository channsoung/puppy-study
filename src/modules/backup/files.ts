import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { inSystemScreen } from '@/modules/systemScreen';

const android = Platform.OS === 'android';

/** Far larger than many years of study. */
const MAX_BYTES = 20_000_000;

/** Opens the share sheet, where the parent can choose "Save to Files" or Google Drive. */
export async function shareText(name: string, text: string): Promise<void> {
  if (Platform.OS === 'web') {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
    return;
  }
  // On its own, so an older copy can be removed before the next one is made.
  const folder = new Directory(Paths.cache, 'backup');
  if (folder.exists) folder.delete();
  folder.create();
  const file = new File(folder, name);
  file.create({ overwrite: true });
  file.write(text);
  try {
    await inSystemScreen(() => shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' }));
  } finally {
    // On Android, the other app may still be reading it.
    if (!android) file.delete();
  }
}

/** Returns null if the parent cancels. */
export async function pickText(): Promise<string | null> {
  // Some Android apps do not know what kind of file it is, and it could then not be chosen.
  const type = android ? '*/*' : 'application/json';
  const result = await inSystemScreen(() => getDocumentAsync({ type, copyToCacheDirectory: true, base64: false }));
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  if ((asset.size ?? 0) > MAX_BYTES) return '';
  if (Platform.OS === 'web') return asset.file ? asset.file.text() : '';
  const file = new File(asset.uri);
  try {
    return await file.text();
  } finally {
    file.delete();
  }
}
