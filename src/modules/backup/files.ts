import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

/** Far larger than many years of study. */
const MAX_BYTES = 20_000_000;

/** Opens the share sheet, where the parent can choose "Save to Files". */
export async function shareText(name: string, text: string): Promise<void> {
  if (Platform.OS === 'web') {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
    return;
  }
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(text);
  try {
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
  } finally {
    file.delete();
  }
}

/** Returns null if the parent cancels. */
export async function pickText(): Promise<string | null> {
  const result = await getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true, base64: false });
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
