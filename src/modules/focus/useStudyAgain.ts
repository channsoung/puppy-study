import { useRouter } from 'expo-router';

import { fitsToday } from '@/modules/rewards/rules';
import { selectMinutesToday, useProgressStore } from '@/modules/rewards/store';

import { useFocusStore } from './store';

/** Starts another session with the same subject and length. Null when it would pass the daily limit. */
export function useStudyAgain(subjectId: string, minutes: number): (() => Promise<boolean>) | null {
  const router = useRouter();
  const start = useFocusStore((state) => state.start);
  const closeResult = useFocusStore((state) => state.closeResult);
  const rules = useProgressStore((state) => state.rules);
  const minutesToday = useProgressStore(selectMinutesToday);
  if (minutes <= 0 || !fitsToday(minutes, minutesToday, rules)) return null;

  return async () => {
    if (!(await closeResult()) || !(await start(subjectId, minutes))) return false;
    router.replace('/session/active');
    return true;
  };
}
