import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useBack } from '@/components/useBack';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { BREAK_MINUTES, useBreakStore } from '@/modules/focus/breakStore';
import { useFocusStore } from '@/modules/focus/store';
import { useStudyAgain } from '@/modules/focus/useStudyAgain';
import { ACHIEVEMENTS } from '@/modules/rewards/achievements';
import { BadgeIcon, CoinIcon } from '@/modules/rewards/components/icons';
import { LevelBar } from '@/modules/rewards/components/LevelBar';
import { getLevel } from '@/modules/rewards/rules';
import { useProgressStore } from '@/modules/rewards/store';
import { getOpened } from '@/modules/room/rooms';
import { colors, fonts, radius, space } from '@/theme';

export default function SessionCompleteScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const { compact, safe } = useLayout();
  const session = useFocusStore((state) => state.session);
  const subjects = useFocusStore((state) => state.subjects);
  const closeResult = useFocusStore((state) => state.closeResult);
  // Keeps the result on screen while it closes.
  const [result] = useState(session);
  const [reward] = useState(useFocusStore((state) => state.reward));
  const totalXp = useProgressStore((state) => state.totalXp);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const startBreak = useBreakStore((state) => state.start);
  const length = result?.openEnded ? null : (result?.targetSeconds ?? 0) / 60;
  const again = useStudyAgain(result?.subjectId ?? '', length);

  /** Stops a second tap while the first one is still saving. */
  const leave = async (action: () => Promise<boolean>) => {
    if (busy) return;
    setBusy(true);
    if (await action()) return;
    setFailed(true);
    setBusy(false);
  };
  const goHome = () =>
    leave(async () => {
      if (!(await closeResult())) return false;
      router.replace('/home');
      return true;
    });
  useBack(() => void goHome());

  if (result?.status !== 'completed' && result?.status !== 'finished_early') return <Redirect href="/home" />;

  const subject = subjects.find(({ id }) => id === result.subjectId);
  const what = subject && subject.id !== 'other' ? ` ${subject.name.toLowerCase()}` : '';
  const minutes = `${result.creditedMinutes} ${result.creditedMinutes === 1 ? 'minute' : 'minutes'}`;

  const takeBreak = () =>
    leave(async () => {
      if (!(await closeResult())) return false;
      startBreak();
      router.replace({
        pathname: '/session/break',
        params: { subject: result.subjectId, minutes: length ?? 'stopwatch' },
      });
      return true;
    });

  const coins = reward?.coins ?? 0;
  const badges = ACHIEVEMENTS.filter(({ id }) => reward?.badgeIds.includes(id));
  const opened = getOpened(getLevel(totalXp - result.creditedMinutes).level, reward?.newLevel ?? 0);
  const news = [
    reward?.newLevel && `You reached level ${reward.newLevel}!`,
    ...opened.map(({ word }) => `The ${word} is open! Find it at Home.`),
    reward?.goalReached && `You reached your ${reward.goalReached} minute goal!`,
  ].filter(Boolean);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: safe.top + space[6], paddingBottom: safe.bottom + space[6] },
      ]}
    >
      <PuppyAvatar activity="celebrating" size={Math.min(compact ? 210 : 280, height * 0.3)} />
      <View>
        <AppText variant="display" style={styles.center}>
          {result.status === 'completed' ? 'Great work!' : 'Nice effort!'}
        </AppText>
        <AppText variant="bodyLg" style={[styles.center, !compact && styles.line]}>
          {failed ? "That didn't save. Please try again." : `You studied${what} for ${minutes}.`}
        </AppText>
      </View>
      <View style={[styles.reward, compact && styles.rewardCompact]}>
        <View style={styles.coins}>
          <CoinIcon size={compact ? 30 : 40} />
          <AppText style={[styles.coinText, compact && styles.coinTextCompact]}>
            {coins > 0 ? `+${coins} ${coins === 1 ? 'coin' : 'coins'}` : 'All coins earned today'}
          </AppText>
        </View>
        <LevelBar totalXp={totalXp} />
        {news.map((line) => (
          <AppText key={String(line)} variant="bodyLg" style={styles.center}>
            {line}
          </AppText>
        ))}
        {badges.map(({ id, name, icon }) => (
          <View key={id} style={styles.badge}>
            <BadgeIcon icon={icon} size={compact ? 34 : 44} earned />
            <AppText variant="bodyLg">New badge and trophy: {name}</AppText>
          </View>
        ))}
      </View>
      <View style={[styles.actions, compact && styles.actionsCompact]}>
        {again ? (
          <>
            <Button label={`Take a ${BREAK_MINUTES} minute break`} disabled={busy} onPress={() => void takeBreak()} />
            <Button variant="secondary" label="Study again" disabled={busy} onPress={() => void leave(again)} />
            <Button variant="secondary" label="Back to the room" disabled={busy} onPress={() => void goHome()} />
          </>
        ) : (
          <Button label="Back to the room" disabled={busy} onPress={() => void goHome()} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FBEEC8' },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space[6], paddingHorizontal: space[6] },
  center: { textAlign: 'center' },
  line: { fontSize: 20, lineHeight: 30 },
  reward: {
    width: 440,
    maxWidth: '100%',
    padding: space[6],
    gap: space[3],
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: '#EBD9A6',
    backgroundColor: colors.surface,
  },
  coins: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[3] },
  coinText: { fontFamily: fonts.headingHeavy, fontSize: 32, lineHeight: 42 },
  coinTextCompact: { fontSize: 24, lineHeight: 30 },
  rewardCompact: { width: 340, padding: space[4], borderRadius: radius.lg },
  badge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[3] },
  actions: { width: 440, maxWidth: '100%', gap: space[3] },
  actionsCompact: { width: 340, gap: space[2] },
});
