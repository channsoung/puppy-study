import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import {
  getMinutesOn,
  getSessionReward,
  getStudyRules,
  settleSessions,
  type SessionReward,
} from '@/database/repositories/rewards';
import {
  acknowledgeSessions,
  getOpenSession,
  getSubjects,
  insertSession,
  saveFavorites,
  updateActiveSession,
  type Subject,
} from '@/database/repositories/sessions';
import type { Database } from '@/database/types';
import { fitsToday } from '@/modules/rewards/rules';
import { useProgressStore } from '@/modules/rewards/store';
import { playSound } from '@/modules/sound/sounds';
import { useAppStore } from '@/modules/settings/store';

import { syncLiveActivity } from './liveActivity';
import { askToNotify, syncEndNotification } from './notifications';
import {
  catchUp,
  finishSession,
  isActive,
  pauseSession,
  resumeSession,
  SESSION_MINUTES,
  startSession,
  toLocalDate,
  type Session,
} from './session';

interface FocusState {
  status: 'loading' | 'ready' | 'error';
  subjects: Subject[];
  /** In progress, or ended with a result the child has not closed yet. */
  session: Session | null;
  /** What the ended session earned. */
  reward: SessionReward | null;
  load: () => Promise<void>;
  /** These return false when the change could not be saved. */
  /** Without a length it is a stopwatch, which stops by itself at the daily limit. */
  start: (subjectId: string, minutes: number | null) => Promise<boolean>;
  pause: () => Promise<boolean>;
  resume: () => Promise<boolean>;
  finish: () => Promise<boolean>;
  /** Completes the session if its time is up. Safe to call at any time. */
  checkTime: () => Promise<boolean>;
  closeResult: () => Promise<boolean>;
  /** Favorite subjects are shown first. */
  setFavorites: (subjectIds: readonly string[]) => Promise<boolean>;
}

/**
 * Saves a change. Ending a session and paying for it happen in one transaction, so a session can
 * never end without its reward.
 */
async function save(db: Database, session: Session): Promise<boolean> {
  if (isActive(session)) return updateActiveSession(db, session);
  let saved = false;
  await db.withTransactionAsync(async () => {
    saved = await updateActiveSession(db, session);
    if (saved) await settleSessions(db, Date.now());
  });
  return saved;
}

const getReward = async (db: Database, session: Session | null) =>
  session && !isActive(session) && session.creditedMinutes > 0 ? getSessionReward(db, session) : null;

export const useFocusStore = create<FocusState>((set, get) => {
  /** Updates what the device shows outside the app. */
  const notify = async (session: Session | null) => {
    const { notificationsEnabled, soundEnabled } = useAppStore.getState().settings;
    const subject = get().subjects.find(({ id }) => id === session?.subjectId);
    await syncLiveActivity(session, subject?.name ?? 'Study time');
    await syncEndNotification(notificationsEnabled ? session : null, soundEnabled);
  };

  const attempt = (task: () => Promise<void>) =>
    inOrder(async () => {
      try {
        await task();
        return true;
      } catch (error) {
        console.error('Could not save the study session', error);
        return false;
      }
    });

  /** Applies a timer rule, saves it, then shows it. */
  const change = (rule: (session: Session, now: number) => Session) =>
    attempt(async () => {
      const current = get().session;
      if (!current || !isActive(current)) return;
      const next = rule(catchUp(current, Date.now()), Date.now());
      if (next === current) return;

      const db = await getDatabase();
      const saved = await save(db, next);
      const session = saved ? next : await getOpenSession(db);
      const reward = await getReward(db, session);
      if (reward) await useProgressStore.getState().refresh();
      set({ session, reward });
      if (saved && next.status === 'completed') void playSound('chime');
      await notify(session);
    });

  return {
    status: 'loading',
    subjects: [],
    session: null,
    reward: null,

    load: () =>
      inOrder(async () => {
        if (get().status === 'error') set({ status: 'loading' });
        try {
          const db = await getDatabase();
          const subjects = await getSubjects(db);
          let session = await getOpenSession(db);
          if (session) {
            const current = catchUp(session, Date.now());
            if (current !== session) await save(db, current);
            session = current;
          }
          // Pays sessions that ended before rewards existed.
          await db.withTransactionAsync(() => settleSessions(db, Date.now()));
          const reward = await getReward(db, session);
          await useProgressStore.getState().refresh();
          set({ status: 'ready', subjects, session, reward });
          await notify(session);
        } catch (error) {
          console.error('Could not open study sessions', error);
          set({ status: 'error' });
        }
      }),

    start: async (subjectId, minutes) => {
      if (useAppStore.getState().settings.notificationsEnabled) await askToNotify();
      return attempt(async () => {
        const current = get().session;
        if (current && isActive(current)) return;
        const db = await getDatabase();
        const now = Date.now();
        const rules = await getStudyRules(db);
        const minutesToday = await getMinutesOn(db, toLocalDate(now));
        if (!fitsToday(minutes ?? SESSION_MINUTES[0], minutesToday, rules)) {
          throw new Error('This session would pass the daily limit.');
        }
        const session = await insertSession(
          db,
          startSession(subjectId, minutes ?? rules.dailyLimitMinutes - minutesToday, now, minutes === null),
        );
        set({ session, reward: null });
        await notify(session);
      });
    },

    pause: () => change(pauseSession),
    resume: () => change(resumeSession),
    finish: () => change(finishSession),
    checkTime: () => change((session) => session),

    closeResult: () =>
      attempt(async () => {
        const current = get().session;
        if (current && isActive(current)) return;
        await acknowledgeSessions(await getDatabase(), Date.now());
        set({ session: null, reward: null });
      }),

    setFavorites: (subjectIds) =>
      attempt(async () => {
        const db = await getDatabase();
        await saveFavorites(db, subjectIds);
        set({ subjects: await getSubjects(db) });
      }),
  };
});
