import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ScreenScroll } from '@/components/ScreenScroll';
import { SmallButton } from '@/components/SmallButton';
import { useLayout } from '@/components/useLayout';
import { MAX_SETS } from '@/database/repositories/cards';
import { ActivityTabs } from '@/modules/activities/components/ActivityTabs';
import { SetForm } from '@/modules/cards/components/SetForm';
import { useCardStore } from '@/modules/cards/store';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { useFocusStore } from '@/modules/focus/store';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { colors, radius, space } from '@/theme';

export default function FlashcardsScreen() {
  const router = useRouter();
  const { compact, portrait } = useLayout();
  const { sets, addSet } = useCardStore();
  const subjects = useFocusStore((state) => state.subjects);
  const [failed, setFailed] = useState(false);

  const open = (id: number) => router.navigate({ pathname: '/flashcards/set', params: { id } });

  return (
    <ScreenScroll title="Activities">
      <ActivityTabs current="/flashcards" />
      {sets.length < MAX_SETS ? (
        <SetForm
          onSave={async (draft) => {
            const id = await addSet(draft);
            setFailed(id === null);
            if (id !== null) open(id);
            return id !== null;
          }}
        />
      ) : (
        <AppText>You have {MAX_SETS} sets. Remove one to make another.</AppText>
      )}
      {failed && <AppText accessibilityLiveRegion="polite">That didn&apos;t save. Please try again.</AppText>}

      {sets.length > 0 && (
        <View style={[styles.sets, compact && styles.setsCompact]}>
          {sets.map(({ id, title, subjectId, cards }) => {
            const subject = subjects.find((item) => item.id === subjectId);
            return (
              <View
                key={id}
                style={[
                  styles.set,
                  compact && styles.setCompact,
                  { backgroundColor: subject ? subjectColor(subject.color) : colors.surface },
                ]}
              >
                <View style={styles.title}>
                  {subject && <SubjectIcon icon={subject.icon} size={compact ? 24 : 30} />}
                  <View style={styles.words}>
                    <AppText variant="h2">{title}</AppText>
                    <AppText>{cards.length === 1 ? '1 card' : `${cards.length} cards`}</AppText>
                  </View>
                </View>
                <View style={styles.actions}>
                  {cards.length > 0 && (
                    <SmallButton
                      label="Practice"
                      about={title}
                      onPress={() => router.navigate({ pathname: '/practice', params: { set: id } })}
                    />
                  )}
                  <SmallButton
                    label={cards.length > 0 ? 'See cards' : 'Add cards'}
                    about={title}
                    onPress={() => open(id)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.puppy}>
        <PuppyAvatar activity="curious" size={compact ? 96 : portrait ? 150 : 130} />
        <AppText variant="bodyLg" style={styles.words}>
          {sets.length === 0
            ? 'Make a set of cards, like "Spelling words". Then we can practice together!'
            : 'Pick a set and I will practice with you.'}
        </AppText>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  sets: { flexDirection: 'row', flexWrap: 'wrap', gap: space[4] },
  setsCompact: { flexDirection: 'column', flexWrap: 'nowrap', gap: space[3] },
  set: {
    flexGrow: 1,
    flexBasis: 300,
    justifyContent: 'space-between',
    padding: space[5],
    gap: space[4],
    borderRadius: radius.xl,
  },
  setCompact: { flexBasis: 'auto', padding: space[4], gap: space[3], borderRadius: radius.lg },
  title: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  words: { flex: 1 },
  actions: { flexDirection: 'row', gap: space[2] },
  puppy: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
});
