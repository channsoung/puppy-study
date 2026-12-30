import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { SmallButton } from '@/components/SmallButton';
import { useBack } from '@/components/useBack';
import { useLayout } from '@/components/useLayout';
import { FlipCard } from '@/modules/cards/components/FlipCard';
import { answer, isFirstAnswer, startPractice } from '@/modules/cards/practice';
import { useCardStore } from '@/modules/cards/store';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { colors, radius, space } from '@/theme';

/** There is no score, no clock, and no coins. The only goal is to know each card once. */
export default function PracticeScreen() {
  const router = useRouter();
  const { compact, safe } = useLayout();
  const { height } = useWindowDimensions();
  const { set: setId } = useLocalSearchParams<{ set?: string }>();
  const set = useCardStore((state) => state.sets.find(({ id }) => id === Number(setId)));
  const setKnown = useCardStore((state) => state.setKnown);
  const [round, setRound] = useState(() => startPractice(set?.cards ?? []));
  const [showBack, setShowBack] = useState(false);
  /** Makes a new card start on its front, even when the same one comes back at once. */
  const [turn, setTurn] = useState(0);

  const leave = () => router.replace({ pathname: '/flashcards/set', params: { id: setId } });
  useBack(leave);
  if (!set || set.cards.length === 0) return <Redirect href="/flashcards" />;

  const card = set.cards.find(({ id }) => id === round.queue[0]);
  const known = round.total - round.queue.length;

  const say = (knewIt: boolean) => {
    if (!card || !showBack) return;
    // If this is not saved, only the order next time is a little different.
    if (isFirstAnswer(round)) void setKnown(card.id, knewIt);
    setRound(answer(round, knewIt));
    setShowBack(false);
    setTurn(turn + 1);
  };
  const startAgain = () => {
    setRound(startPractice(set.cards));
    setShowBack(false);
    setTurn(turn + 1);
  };

  return (
    <View
      style={[
        styles.root,
        { paddingTop: safe.top + space[4], paddingBottom: safe.bottom + (compact ? space[4] : space[8]) },
      ]}
    >
      <View style={styles.header}>
        <AppText variant="h2" numberOfLines={1} style={styles.title}>
          {set.title}
        </AppText>
        <SmallButton label={card ? 'Stop here' : 'Close'} onPress={leave} />
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${known} of ${round.total} cards done`}
        style={styles.track}
      >
        <View style={[styles.fill, { width: `${(known / round.total) * 100}%` }]} />
      </View>

      {card ? (
        <>
          <View style={styles.middle}>
            <FlipCard key={turn} card={card} showBack={showBack} onTap={() => setShowBack(true)} />
            <PuppyAvatar activity={showBack ? 'happy' : 'curious'} size={Math.min(compact ? 130 : 190, height * 0.2)} />
          </View>
          <View style={[styles.actions, compact && styles.actionsCompact]}>
            {showBack ? (
              <>
                <View style={styles.action}>
                  <Button variant="secondary" label="Still learning" onPress={() => say(false)} />
                </View>
                <View style={styles.action}>
                  <Button label="I knew it" onPress={() => say(true)} />
                </View>
              </>
            ) : (
              <View style={styles.action}>
                <Button label="Show the answer" onPress={() => setShowBack(true)} />
              </View>
            )}
          </View>
        </>
      ) : (
        <>
          <View style={styles.middle}>
            <PuppyAvatar activity="celebrating" size={Math.min(compact ? 210 : 280, height * 0.34)} />
            <AppText variant="display" accessibilityLiveRegion="polite" style={styles.center}>
              You did it!
            </AppText>
            <AppText variant="bodyLg" style={styles.center}>
              {round.total === 1 ? 'You practiced your card.' : `You practiced all ${round.total} cards.`}
              {round.again.length > 0 && ' The tricky ones come first next time.'}
            </AppText>
          </View>
          <View style={[styles.actions, styles.column, compact && styles.actionsCompact]}>
            <Button label="Back to the cards" onPress={leave} />
            <Button variant="secondary" label="Practice again" onPress={startAgain} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: space[4], paddingHorizontal: space[5], backgroundColor: '#DFE8D6' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  title: { flex: 1 },
  track: { height: 12, borderRadius: radius.full, overflow: 'hidden', backgroundColor: colors.surface },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: '#8FAF9A' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[4] },
  center: { textAlign: 'center' },
  actions: { flexDirection: 'row', alignSelf: 'center', width: 440, maxWidth: '100%', gap: space[3] },
  actionsCompact: { width: 360, gap: space[2] },
  column: { flexDirection: 'column' },
  action: { flex: 1 },
});
