import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { Countdown } from '@/modules/focus/components/Countdown';
import { FinishEarlyDialog } from '@/modules/focus/components/FinishEarlyDialog';
import { KeepScreenOn } from '@/modules/focus/components/KeepScreenOn';
import { StudySoundButton } from '@/modules/sound/components/StudySoundButton';
import { getElapsedSeconds, getRemainingSeconds } from '@/modules/focus/session';
import { useFocusStore } from '@/modules/focus/store';
import { SubjectIcon } from '@/modules/focus/subjects';
import { useAppStore } from '@/modules/settings/store';
import { colors, radius, space } from '@/theme';

export default function ActiveSessionScreen() {
  const router = useRouter();
  const { portrait, compact, safe } = useLayout();
  const { width, height } = useWindowDimensions();
  const { session, subjects, pause, resume, finish, checkTime, closeResult } = useFocusStore();
  const puppyName = useAppStore((state) => state.profile?.puppyName ?? 'Coco');

  const [now, setNow] = useState(() => Date.now());
  /** While the dialog is open, remembers whether to start the timer again afterward. */
  const [dialog, setDialog] = useState<{ wasRunning: boolean } | null>(null);
  const [failed, setFailed] = useState(false);

  const status = session?.status;
  const running = status === 'running';

  // This only refreshes the display. Saved times decide what it shows.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const timeIsUp = running && session !== null && getRemainingSeconds(session, now) <= 0;
  const clockMovedBack = running && session?.lastResumedAt != null && now < session.lastResumedAt - 1000;
  useEffect(() => {
    if (!timeIsUp && !clockMovedBack) return;
    void checkTime();
    // Tries again if saving failed.
    const retry = setInterval(() => void checkTime(), 3000);
    return () => clearInterval(retry);
  }, [timeIsUp, clockMovedBack, checkTime]);

  useEffect(() => {
    if (status !== 'discarded') return;
    void closeResult();
    router.replace({ pathname: '/home', params: { from: 'short-session' } });
  }, [status, closeResult, router]);

  if (status === 'completed' || status === 'finished_early') return <Redirect href="/session/complete" />;
  if (status === 'discarded') return null;
  if (!session) return <Redirect href="/home" />;

  const subject = subjects.find(({ id }) => id === session.subjectId);
  // A change can be newer than the last display refresh.
  const time = Math.max(now, session.lastResumedAt ?? 0);
  const elapsed = getElapsedSeconds(session, time);
  const attempt = async (action: () => Promise<boolean>) => setFailed(!(await action()));

  const openDialog = async () => {
    if (running && !(await pause())) {
      setFailed(true);
      return;
    }
    setDialog({ wasRunning: running });
  };
  const keepGoing = () => {
    if (dialog?.wasRunning) void attempt(resume);
    setDialog(null);
  };
  const finishNow = () => {
    setDialog(null);
    void attempt(finish);
  };

  return (
    <View style={styles.root}>
      {running && <KeepScreenOn />}
      <View style={styles.hill} />
      <View
        style={[
          styles.content,
          {
            paddingTop: safe.top + (compact ? space[8] : portrait ? 80 : space[6]),
            paddingBottom: safe.bottom + (compact ? space[6] : portrait ? 60 : space[5]),
          },
        ]}
      >
        <View style={styles.clock}>
          <View style={styles.subject}>
            {subject && running && <SubjectIcon icon={subject.icon} size={compact ? 22 : 26} />}
            <AppText variant="h2">{running ? (subject?.name ?? 'Study time') : 'Paused'}</AppText>
          </View>
          <Countdown
            seconds={session.openEnded ? Math.floor(elapsed) : getRemainingSeconds(session, time)}
            countsUp={session.openEnded}
            fontSize={Math.min(164, width * 0.24, height * 0.2)}
          />
          {!session.openEnded && (
            <View
              style={[
                styles.track,
                compact && styles.trackCompact,
                { width: Math.min(compact ? 280 : 440, width - space[6] * 2) },
              ]}
            >
              <View style={[styles.fill, { width: `${(elapsed / session.targetSeconds) * 100}%` }]} />
            </View>
          )}
        </View>

        <View style={styles.puppy}>
          <PuppyAvatar
            activity={running ? 'studying' : 'idle'}
            size={Math.min(portrait ? 380 : 262, height * (compact ? 0.3 : 0.32))}
          />
          <AppText variant="bodyLg">
            {failed
              ? "That didn't save. Please try again."
              : running
                ? `${puppyName} is reading with you.`
                : 'Take a breath. Your time is saved.'}
          </AppText>
        </View>

        <View style={styles.actions}>
          <View style={compact ? styles.mainCompact : styles.mainAction}>
            <Button label={running ? 'Pause' : 'Resume'} onPress={() => void attempt(running ? pause : resume)} />
          </View>
          <Button
            variant="secondary"
            label={session.openEnded ? 'Finish' : 'Finish early'}
            onPress={() => void openDialog()}
          />
        </View>
        <StudySoundButton running={running} />
      </View>

      {dialog && (
        <FinishEarlyDialog
          minutes={Math.floor(elapsed / 60)}
          stopwatch={session.openEnded}
          puppyName={puppyName}
          onKeepGoing={keepGoing}
          onFinish={finishNow}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: '#DDE9EC' },
  hill: {
    position: 'absolute',
    left: '-10%',
    right: '-10%',
    bottom: '-14%',
    height: '46%',
    borderTopLeftRadius: 9999,
    borderTopRightRadius: 9999,
    backgroundColor: '#C9DCCB',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingHorizontal: space[6],
  },
  clock: { alignItems: 'center' },
  subject: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  track: {
    height: 14,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  trackCompact: { height: 10 },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: '#8FAF9A' },
  puppy: { alignItems: 'center', gap: space[3] },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  mainAction: { minWidth: 200 },
  mainCompact: { minWidth: 150 },
});
