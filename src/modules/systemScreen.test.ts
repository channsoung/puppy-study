import { Platform } from 'react-native';

import { inSystemScreen, isInSystemScreen } from './systemScreen';

const os = Platform.OS;
afterEach(() => {
  Platform.OS = os;
});

test('on Android, the file picker does not count as leaving the app', async () => {
  Platform.OS = 'android';
  expect(isInSystemScreen()).toBe(false);
  expect(await inSystemScreen(async () => isInSystemScreen())).toBe(true);
  expect(isInSystemScreen()).toBe(false);
});

test('a picker that fails still ends', async () => {
  Platform.OS = 'android';
  await expect(inSystemScreen(() => Promise.reject(new Error('closed')))).rejects.toThrow('closed');
  expect(isInSystemScreen()).toBe(false);
});

test('on iOS, leaving always counts', async () => {
  Platform.OS = 'ios';
  expect(await inSystemScreen(async () => isInSystemScreen())).toBe(false);
});
