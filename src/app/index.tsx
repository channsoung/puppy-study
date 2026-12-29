import { Redirect } from 'expo-router';

import { isActive } from '@/modules/focus/session';
import { useFocusStore } from '@/modules/focus/store';
import { useAppStore } from '@/modules/settings/store';

/** Opens the app where the child left off. */
export default function Index() {
  const onboarded = useAppStore((state) => state.profile?.onboardedAt != null);
  const session = useFocusStore((state) => state.session);

  if (!onboarded) return <Redirect href="/onboarding/welcome" />;
  if (session) return <Redirect href={isActive(session) ? '/session/active' : '/session/complete'} />;
  return <Redirect href="/home" />;
}
