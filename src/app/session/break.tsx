import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useBack } from '@/components/useBack';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { useBreakStore } from '@/modules/focus/breakStore';
import { Countdown } from '@/modules/focus/components/Countdown';
import { useStudyAgain } from '@/modules/focus/useStudyAgain';
import { useAppStore } from '@/modules/settings/store';
import { playSound } from '@/modules/sound/sounds';
import { space } from '@/theme';

/** The screen may switch off by itself here, because a break is better without one. */
export default function BreakScreen() {
  const router = useRouter();
  const { compact, safe } = useLayout();
  const { width, height } = useWindowDimensions();
  const { subject = '', minutes = '0' } = useLocalSearchParams<{ subject?: string; minutes?: string }>();
  const puppyName = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const end = useBreakStore((state) => state.end);
  // Kept, because ending the break changes the store while this is still on screen.
  const [endsAt] = useState(useBreakStore((state) => state.endsAt));
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const again = useStudyAgain(subject, minutes === 'stopwatch' ? null : Number(minutes));

  const over = endsAt !== null && now >= endsAt;
  useEffect(() => {
    if (over) {
      void playSound('chime');
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [over]);

  const leave = () => {
    end();
    router.replace('/home');
  };
  useBack(leave);

  if (endsAt === null) return <Redirect href="/home" />;

  const studyAgain = async () => {
    if (!again || busy) return;
    setBusy(true);
    end();
    if (await again()) return;
    setFailed(true);
    setBusy(false);
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: safe.top + space[6], paddingBottom: safe.bottom + space[6] },
      ]}
    >
      <View style={styles.words}>
        <AppText variant="h1" style={styles.center}>
          {over ? 'Break time is over' : 'Break time'}
        </AppText>
        {!over && (
          <Countdown
            seconds={Math.max(0, Math.ceil((endsAt - now) / 1000))}
            fontSize={Math.min(110, width * 0.18, height * 0.16)}
          />
        )}
      </View>
      <PuppyAvatar activity={over ? 'happy' : 'sleeping'} size={Math.min(compact ? 220 : 300, height * 0.32)} />
      <AppText variant="bodyLg" accessibilityLiveRegion="polite" style={[styles.center, styles.line]}>
        {failed
          ? "That didn't start. Please try again."
          : over
            ? `${puppyName} is ready when you are.`
            : `${puppyName} is having a nap. Stretch, drink some water, or look out of the window.`}
      </AppText>
      <View style={[styles.actions, compact && styles.actionsCompact]}>
        {again && (
          <Button
            variant={over ? 'primary' : 'secondary'}
            label="Study again"
            disabled={busy}
            onPress={() => void studyAgain()}
          />
        )}
        <Button
          variant={over && !again ? 'primary' : 'secondary'}
          label="Back to the room"
          disabled={busy}
          onPress={leave}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#E6E0F0' },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space[6], paddingHorizontal: space[6] },
  words: { alignItems: 'center', gap: space[2] },
  center: { textAlign: 'center' },
  line: { maxWidth: 440 },
  actions: { width: 440, maxWidth: '100%', gap: space[3] },
  actionsCompact: { width: 340, gap: space[2] },
});
