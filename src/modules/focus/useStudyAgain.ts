import { useRouter } from 'expo-router';

import { fitsToday } from '@/modules/rewards/rules';
import { selectMinutesToday, useProgressStore } from '@/modules/rewards/store';

import { SESSION_MINUTES } from './session';
import { useFocusStore } from './store';

/**
 * Starts another session with the same subject and length. No length means a stopwatch. Null when it would pass the daily limit.
 */
export function useStudyAgain(subjectId: string, minutes: number | null): (() => Promise<boolean>) | null {
  const router = useRouter();
  const start = useFocusStore((state) => state.start);
  const closeResult = useFocusStore((state) => state.closeResult);
  const rules = useProgressStore((state) => state.rules);
  const minutesToday = useProgressStore(selectMinutesToday);
  if (minutes === 0 || !fitsToday(minutes ?? SESSION_MINUTES[0], minutesToday, rules)) return null;

  return async () => {
    if (!(await closeResult()) || !(await start(subjectId, minutes))) return false;
    router.replace('/session/active');
    return true;
  };
}
