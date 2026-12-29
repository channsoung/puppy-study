import { Redirect } from 'expo-router';

import { isActive } from '@/modules/focus/session';
import { useFocusStore } from '@/modules/focus/store';
import { useAppStore } from '@/modules/settings/store';

/** Opens the app where the child left off. */
export default function Index() {
  const onboarded = useAppStore((state) => state.profile?.onboardedAt != null);
  const personalized = useAppStore((state) => state.profile?.personalizedAt != null);
  const session = useFocusStore((state) => state.session);

  if (!onboarded) return <Redirect href={personalized ? '/onboarding/first-room' : '/onboarding/welcome'} />;
  if (session) return <Redirect href={isActive(session) ? '/session/active' : '/session/complete'} />;
  // Someone who used the app before it could be personalized sees setup once.
  if (!personalized) return <Redirect href="/onboarding/setup" />;
  return <Redirect href="/home" />;
}
