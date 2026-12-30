import { useAppStore } from '@/modules/settings/store';

import { useBreakStore } from './breakStore';
import { syncBreakNotification } from './notifications';

jest.mock('./notifications', () => ({ syncBreakNotification: jest.fn(async () => undefined) }));
jest.mock('@/database/client', () => ({ getDatabase: jest.fn() }));
const notify = jest.mocked(syncBreakNotification);

const T0 = Date.parse('2027-01-10T10:00:00.000Z');
const allow = (notificationsEnabled: boolean) =>
  useAppStore.setState(({ settings }) => ({ settings: { ...settings, notificationsEnabled } }));

beforeEach(() => {
  jest.useFakeTimers({ now: T0 });
  notify.mockClear();
});
afterEach(() => jest.useRealTimers());

test('a break lasts five minutes, and ending it cancels the message', () => {
  allow(true);
  useBreakStore.getState().start();
  expect(useBreakStore.getState().endsAt).toBe(T0 + 5 * 60_000);
  expect(notify).toHaveBeenLastCalledWith(T0 + 5 * 60_000, expect.any(Boolean));
  useBreakStore.getState().end();
  expect(useBreakStore.getState().endsAt).toBeNull();
  expect(notify).toHaveBeenLastCalledWith(null, false);
});

test('no message is planned when messages are off', () => {
  allow(false);
  useBreakStore.getState().start();
  expect(notify).not.toHaveBeenCalled();
});
