import { migrate } from '@/database/migrate';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';
import { getStudyRules } from '@/database/repositories/rewards';
import { DEFAULT_RULES, type StudyRules } from '@/modules/rewards/rules';
import { useProgressStore } from '@/modules/rewards/store';

import { checkCode, checkPin, createPin, formatCode, hasPin } from './pin';
import { RULE_CONTROLS, stepMinutes, stepRule } from './rules';

let mockDb: Database;
let mockStored: string | null = null;
jest.mock('@/database/client', () => ({ getDatabase: async () => mockDb }));
jest.mock('./secureStorage', () => ({
  readPinRecord: async () => mockStored,
  writePinRecord: async (value: string) => {
    mockStored = value;
  },
}));
jest.mock('expo-crypto', () => {
  const crypto = jest.requireActual<typeof import('node:crypto')>('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'sha256' },
    digestStringAsync: async (name: string, text: string) => crypto.createHash(name).update(text).digest('hex'),
    getRandomBytes: (size: number) => new Uint8Array(crypto.randomBytes(size)),
  };
});

const T0 = 1_800_000_000_000;

beforeEach(async () => {
  mockStored = null;
  mockDb = createTestDatabase();
  await migrate(mockDb);
});

test('only the right PIN opens Parent Zone, and neither secret is saved as text', async () => {
  expect(await hasPin()).toBe(false);
  const code = await createPin('4821');
  expect(await hasPin()).toBe(true);
  expect(await checkPin('4821')).toEqual({ ok: true });
  expect(await checkPin('1234')).toEqual({ ok: false, waitSeconds: 0 });
  expect(mockStored).not.toContain('4821');
  expect(mockStored).not.toContain(code);
});

test('five wrong tries make even the right PIN wait a minute', async () => {
  await createPin('4821');
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    expect(await checkPin('0000', T0)).toEqual({ ok: false, waitSeconds: 0 });
  }
  expect(await checkPin('0000', T0)).toEqual({ ok: false, waitSeconds: 60 });
  expect(await checkPin('4821', T0 + 30_000)).toEqual({ ok: false, waitSeconds: 30 });
  // Moving the clock back never makes the wait longer.
  expect(await checkPin('4821', T0 - 9_000_000)).toEqual({ ok: false, waitSeconds: 60 });
  expect(await checkPin('4821', T0 + 60_000)).toEqual({ ok: true });
});

test('a right PIN clears earlier mistakes', async () => {
  await createPin('4821');
  for (const pin of ['1', '2', '3', '4']) await checkPin(pin, T0);
  await checkPin('4821', T0);
  expect(await checkPin('0000', T0)).toEqual({ ok: false, waitSeconds: 0 });
});

test('the recovery code works however it is typed, and a new PIN replaces it', async () => {
  const code = await createPin('4821');
  expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
  expect(await checkCode(formatCode(code).toLowerCase())).toEqual({ ok: true });
  expect(await checkCode('AAAA-AAAA')).toMatchObject({ ok: false });
  await createPin('1357');
  expect(await checkCode(code)).toMatchObject({ ok: false });
  expect(await checkPin('4821')).toMatchObject({ ok: false });
});

test('a PIN left over from a deleted install is ignored', async () => {
  await createPin('4821');
  mockDb = createTestDatabase();
  await migrate(mockDb);
  expect(await hasPin()).toBe(false);
});

const control = (key: keyof StudyRules) => RULE_CONTROLS.find((item) => item.key === key)!;

test('every setting can reach both ends of its range, and the database accepts each step', async () => {
  for (const item of RULE_CONTROLS) {
    let rules: StudyRules = { ...DEFAULT_RULES, dailyLimitMinutes: 180 };
    for (const direction of [-1, 1] as const) {
      for (let next = stepRule(rules, item, direction); next; next = stepRule(rules, item, direction)) {
        rules = next;
        expect(await useProgressStore.getState().saveRules(rules)).toBe(true);
        expect(await getStudyRules(mockDb)).toEqual(rules);
      }
      expect(rules[item.key]).toBe(direction === 1 ? item.max : item.min);
    }
  }
});

test('the goal never passes the limit', () => {
  const limit = control('dailyLimitMinutes');
  const goal = control('dailyGoalMinutes');
  const rules = { ...DEFAULT_RULES, dailyLimitMinutes: 30, dailyGoalMinutes: 30 };
  expect(stepRule(rules, goal, 1)).toBeNull();
  expect(stepRule(rules, limit, -1)).toMatchObject({ dailyLimitMinutes: 15, dailyGoalMinutes: 15 });
});

test('minutes move in fives and stop at both ends', () => {
  expect(stepMinutes(47, -1, 0, 47)).toBe(45);
  expect(stepMinutes(45, 1, 0, 47)).toBe(47);
  expect(stepMinutes(5, -1, 0, 47)).toBe(0);
  expect(stepMinutes(3, -1, 0, 3)).toBe(0);
  expect(stepMinutes(120, 1, 5, 120)).toBe(120);
});
