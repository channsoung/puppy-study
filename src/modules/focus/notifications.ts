import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getEndTime, type Session } from './session';

/** Local notifications only. They tell the child time is up. The timer never depends on them. */
const ID = 'focus-session-end';
const supported = Platform.OS !== 'web';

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
      await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    }
  } catch (error) {
    console.warn('Could not ask about notifications', error);
  }
}

/** Makes the scheduled notification match the session. */
export async function syncEndNotification(session: Session | null, sound: boolean): Promise<void> {
  if (!supported) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(ID);
    await Notifications.dismissNotificationAsync(ID);
    const end = session && getEndTime(session);
    if (!end || end <= Date.now()) return;
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: { title: 'Great work!', body: 'Your study time is finished.', sound },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: end },
    });
  } catch (error) {
    console.warn('Could not update the notification', error);
  }
}
