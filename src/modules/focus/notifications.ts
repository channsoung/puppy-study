import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { inSystemScreen } from '@/modules/systemScreen';

import { getEndTime, type Session } from './session';

/** Local notifications only. They tell the child time is up. The timer never depends on them. */
const ID = 'focus-session-end';
const BREAK_ID = 'break-end';
const supported = Platform.OS !== 'web';

/** Android decides the sound by channel, and a channel's sound can't change later. So there are two. */
const CHANNELS = { loud: 'session-end', quiet: 'session-end-quiet' } as const;
/* eslint-disable import/namespace -- These lists exist, but the rule can't read how the library builds them. */
async function prepareChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const lockscreenVisibility = Notifications.AndroidNotificationVisibility.PUBLIC;
  await Notifications.setNotificationChannelAsync(CHANNELS.loud, {
    name: 'Time is up',
    importance: Notifications.AndroidImportance.HIGH,
    lockscreenVisibility,
  });
  await Notifications.setNotificationChannelAsync(CHANNELS.quiet, {
    name: 'Time is up, without sound',
    importance: Notifications.AndroidImportance.DEFAULT,
    lockscreenVisibility,
    sound: null,
    enableVibrate: false,
  });
}
/* eslint-enable import/namespace */

if (supported) {
  // The app already shows the result when it is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Asks once. The timer works the same whatever the answer is. */
export async function askToNotify(): Promise<void> {
  if (!supported) return;
  try {
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (!granted && canAskAgain) {
      await inSystemScreen(() =>
        Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } }),
      );
    }
  } catch (error) {
    console.warn('Could not ask about notifications', error);
  }
}

/** Replaces what was planned under this ID. Without an end, nothing is planned. */
async function plan(
  id: string,
  end: number | null,
  words: { title: string; body: string },
  sound: boolean,
): Promise<void> {
  if (!supported) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
    await Notifications.dismissNotificationAsync(id);
    if (!end || end <= Date.now()) return;
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return;
    await prepareChannels();
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { ...words, sound },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: end,
        channelId: sound ? CHANNELS.loud : CHANNELS.quiet,
      },
    });
  } catch (error) {
    console.warn('Could not update the notification', error);
  }
}

/** Makes the scheduled notification match the session. */
export const syncEndNotification = (session: Session | null, sound: boolean) =>
  plan(ID, session && getEndTime(session), { title: 'Great work!', body: 'Your study time is finished.' }, sound);

/** Null when there is no break. */
export const syncBreakNotification = (endsAt: number | null, sound: boolean) =>
  plan(BREAK_ID, endsAt, { title: 'Break time is over', body: "Come back when you're ready." }, sound);
