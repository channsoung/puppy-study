import {
  aesDecryptAsync,
  AESEncryptionKey,
  aesEncryptAsync,
  AESSealedData,
  CryptoDigestAlgorithm,
  digestStringAsync,
  getRandomBytes,
} from 'expo-crypto';

/**
 * The family code is the encryption key itself: 128 random bits in 26 letters, then 2 letters that
 * catch typing mistakes. It is never sent anywhere. Leaves out letters and digits that look alike.
 */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KEY_BYTES = 16;
const KEY_LETTERS = 26;
const CHECK_LETTERS = 2;

function toLetters(bytes: Uint8Array): string {
  let bits = 0;
  let count = 0;
  let text = '';
  for (const byte of bytes) {
    bits = (bits << 8) | byte;
    count += 8;
    while (count >= 5) {
      count -= 5;
      text += LETTERS[(bits >> count) & 31];
    }
    bits &= (1 << count) - 1;
  }
  return count > 0 ? text + LETTERS[(bits << (5 - count)) & 31] : text;
}

function toBytes(text: string): Uint8Array {
  const bytes = new Uint8Array(KEY_BYTES);
  let bits = 0;
  let count = 0;
  let at = 0;
  for (const letter of text) {
    bits = (bits << 5) | LETTERS.indexOf(letter);
    count += 5;
    if (count >= 8 && at < KEY_BYTES) {
      count -= 8;
      bytes[at++] = (bits >> count) & 255;
    }
    bits &= (1 << count) - 1;
  }
  return bytes;
}

async function getCheck(letters: string): Promise<string> {
  const hash = await digestStringAsync(CryptoDigestAlgorithm.SHA256, `family-code:${letters}`);
  return [0, 2].map((at) => LETTERS[parseInt(hash.slice(at, at + 2), 16) % LETTERS.length]).join('');
}

export async function makeFamilyCode(): Promise<string> {
  const letters = toLetters(getRandomBytes(KEY_BYTES));
  return letters + (await getCheck(letters));
}

/** Accepts any case, spaces, and dashes. Null when it cannot be a family code. */
export async function readFamilyCode(text: string): Promise<string | null> {
  const code = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== KEY_LETTERS + CHECK_LETTERS || [...code].some((letter) => !LETTERS.includes(letter))) return null;
  const letters = code.slice(0, KEY_LETTERS);
  return (await getCheck(letters)) === code.slice(KEY_LETTERS) ? code : null;
}

export const formatFamilyCode = (code: string) => code.match(/.{1,4}/g)?.join('-') ?? code;

const getKey = (code: string) => AESEncryptionKey.import(toBytes(code.slice(0, KEY_LETTERS)));

/**
 * Encrypts anything that can be JSON. "place" says what it is and whom it belongs to. It must match
 * when opening, so the service cannot swap one child's data for another's.
 */
export async function seal(code: string, place: string, value: unknown): Promise<string> {
  const sealed = await aesEncryptAsync(new TextEncoder().encode(JSON.stringify(value)), await getKey(code), {
    additionalData: new TextEncoder().encode(place),
  });
  return sealed.combined('base64');
}

/** Throws when the code is wrong or the data was changed. */
export async function unseal(code: string, place: string, data: string): Promise<unknown> {
  const bytes = await aesDecryptAsync(AESSealedData.fromCombined(data), await getKey(code), {
    additionalData: new TextEncoder().encode(place),
  });
  return JSON.parse(new TextDecoder().decode(bytes));
}

export const fingerprint = (value: unknown) => digestStringAsync(CryptoDigestAlgorithm.SHA256, JSON.stringify(value));
