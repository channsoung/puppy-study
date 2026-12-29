import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytes } from 'expo-crypto';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { getInstallId } from '@/database/repositories/profile';

import { readPinRecord, writePinRecord } from './secureStorage';

/**
 * Keeps a child out of the parent settings. It is not strong security: a 4-digit PIN can be guessed
 * by anyone who can read the device's storage.
 */
export const PIN_LENGTH = 4;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60_000;

/** Leaves out letters and digits that look alike. */
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;

interface Secret {
  salt: string;
  hash: string;
}

interface PinRecord {
  /**
   * iPadOS keeps secure storage after an app is deleted. A record from an earlier install is
   * ignored, so reinstalling always gives a way back in.
   */
  installId: string;
  pin: Secret;
  code: Secret;
  failures: number;
  lockedUntil: number;
}

export type CheckResult = { ok: true } | { ok: false; waitSeconds: number };

const toHex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const hash = (salt: string, value: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, `${salt}:${value}`);

async function makeSecret(value: string): Promise<Secret> {
  const salt = toHex(getRandomBytes(16));
  return { salt, hash: await hash(salt, value) };
}

function makeCode(): string {
  // 32 letters divide 256 evenly, so each is equally likely.
  return [...getRandomBytes(CODE_LENGTH)].map((byte) => CODE_LETTERS[byte % CODE_LETTERS.length]).join('');
}

export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
const cleanCode = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');

async function read(): Promise<PinRecord | null> {
  const text = await readPinRecord();
  if (text === null) return null;
  let record: PinRecord;
  try {
    record = JSON.parse(text) as PinRecord;
  } catch {
    return null;
  }
  return record.installId === (await getInstallId(await getDatabase())) ? record : null;
}

const write = (record: PinRecord) => writePinRecord(JSON.stringify(record));

export const hasPin = async () => (await read()) !== null;

/** Saves a new PIN and returns a new recovery code. The code is shown once and never saved. */
export function createPin(pin: string): Promise<string> {
  return inOrder(async () => {
    const code = makeCode();
    await write({
      installId: await getInstallId(await getDatabase()),
      pin: await makeSecret(pin),
      code: await makeSecret(code),
      failures: 0,
      lockedUntil: 0,
    });
    return code;
  });
}

function check(kind: 'pin' | 'code', value: string, now: number): Promise<CheckResult> {
  return inOrder(async () => {
    const record = await read();
    if (!record) return { ok: false, waitSeconds: 0 };

    // Never longer than a minute, even if the clock was moved.
    const wait = Math.min(record.lockedUntil - now, LOCK_MS);
    if (wait > 0) return { ok: false, waitSeconds: Math.ceil(wait / 1000) };

    const secret = record[kind];
    if ((await hash(secret.salt, value)) === secret.hash) {
      if (record.failures > 0) await write({ ...record, failures: 0, lockedUntil: 0 });
      return { ok: true };
    }

    const failures = record.failures + 1;
    const locked = failures >= MAX_ATTEMPTS;
    await write({ ...record, failures: locked ? 0 : failures, lockedUntil: locked ? now + LOCK_MS : 0 });
    return { ok: false, waitSeconds: locked ? LOCK_MS / 1000 : 0 };
  });
}

export const checkPin = (pin: string, now = Date.now()) => check('pin', pin, now);
/** Accepts the code in any case, with or without the dash. */
export const checkCode = (code: string, now = Date.now()) => check('code', cleanCode(code), now);
