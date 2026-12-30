import { requireOptionalNativeModule } from 'expo';

import { getElapsedSeconds, getEndTime, getRemainingSeconds, isActive, type Session } from './session';

/** Shows the countdown on the lock screen, so the device can be locked while studying. */
interface StudyActivity {
  show(subject: string, startsAt: number, endsAt: number, pausedAt: string | null, countsUp: boolean): Promise<void>;
  hide(): Promise<void>;
}

/** Missing in the browser. The timer never depends on it. */
const native = requireOptionalNativeModule<StudyActivity>('StudyActivity');

/** Makes the lock screen match the session. The device does the counting. */
export async function syncLiveActivity(session: Session | null, subject: string): Promise<void> {
  if (!native) return;
  try {
    const now = Date.now();
    const left = session ? getRemainingSeconds(session, now) : 0;
    if (!session || !isActive(session) || left <= 0) return await native.hide();
    const endsAt = getEndTime(session) ?? now + left * 1000;
    const shown = session.openEnded ? Math.floor(getElapsedSeconds(session, now)) : left;
    const paused = `${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`;
    await native.show(
      subject,
      endsAt - session.targetSeconds * 1000,
      endsAt,
      session.status === 'paused' ? paused : null,
      session.openEnded,
    );
  } catch (error) {
    console.warn('Could not update the lock screen', error);
  }
}
