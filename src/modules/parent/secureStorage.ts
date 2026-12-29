import { readSecret, writeSecret } from '@/storage/secret';

const KEY = 'parent-pin';

export const readPinRecord = () => readSecret(KEY);
export const writePinRecord = (value: string) => writeSecret(KEY, value);
