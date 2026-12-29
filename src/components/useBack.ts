import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/** What Android's back button or gesture does here. Without this, it closes the app or the screen. */
export function useBack(onBack: () => void) {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current();
      return true;
    });
    return () => subscription.remove();
  }, []);
}
