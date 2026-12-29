import { Redirect } from 'expo-router';

import { useAppStore } from '@/modules/settings/store';

export default function Index() {
  const onboarded = useAppStore((state) => state.profile?.onboardedAt != null);
  return <Redirect href={onboarded ? '/home' : '/onboarding/welcome'} />;
}
