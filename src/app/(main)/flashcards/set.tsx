import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { RemoveDialog } from '@/components/RemoveDialog';
import { ScreenScroll } from '@/components/ScreenScroll';
import { SmallButton } from '@/components/SmallButton';
import { useBack } from '@/components/useBack';
import { useCompact } from '@/components/useLayout';
import { MAX_CARDS, type Card } from '@/database/repositories/cards';
import { CardForm } from '@/modules/cards/components/CardForm';
import { SetForm } from '@/modules/cards/components/SetForm';
import { useCardStore } from '@/modules/cards/store';
import { colors, fonts, radius, space } from '@/theme';

export default function CardSetScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  // Each set starts fresh, with nothing left in the boxes from the one before.
  return <CardSetDetails key={id} id={Number(id)} />;
}

function CardSetDetails({ id }: { id: number }) {
  const router = useRouter();
  const compact = useCompact();
  const { sets, editSet, removeSet, addCard, editCard, removeCard } = useCardStore();
  const set = sets.find((item) => item.id === id);
  /** The card being changed, or "set" for the name and subject. */
  const [editing, setEditing] = useState<number | 'set' | null>(null);
  const [removing, setRemoving] = useState<Card | 'set' | null>(null);
  const [failed, setFailed] = useState(false);

  const leave = () => router.navigate('/flashcards');
  useBack(leave);
  if (!set) return <Redirect href="/flashcards" />;

  const change = async (saving: Promise<boolean>) => {
    const saved = await saving;
    setFailed(!saved);
    if (saved) setEditing(null);
    return saved;
  };
  const remove = () => {
    if (removing === null) return;
    setRemoving(null);
    void change(removing === 'set' ? removeSet(id) : removeCard(removing.id));
  };

  return (
    <ScreenScroll title={set.title}>
      <View style={styles.buttons}>
        <SmallButton label="All sets" onPress={leave} />
        {editing !== 'set' && <SmallButton label="Edit set" onPress={() => setEditing('set')} />}
      </View>
      {editing === 'set' && (
        <SetForm
          start={set}
          onSave={(draft) => change(editSet(id, draft))}
          onCancel={() => setEditing(null)}
          onRemove={() => setRemoving('set')}
        />
      )}
      {failed && <AppText accessibilityLiveRegion="polite">That didn&apos;t save. Please try again.</AppText>}

      {set.cards.length > 0 && (
        <View style={styles.buttons}>
          <Button label="Practice" onPress={() => router.navigate({ pathname: '/practice', params: { set: id } })} />
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="h2">Add a card</AppText>
        {set.cards.length < MAX_CARDS ? (
          <CardForm onSave={(text) => change(addCard(id, text))} />
        ) : (
          <AppText>This set is full with {MAX_CARDS} cards. You can make another set.</AppText>
        )}
      </View>

      {set.cards.length > 0 && (
        <View style={styles.section}>
          <AppText variant="h2">{set.cards.length === 1 ? '1 card' : `${set.cards.length} cards`}</AppText>
          <View style={[styles.list, compact && styles.listCompact]}>
            {[...set.cards].reverse().map((card, index) => (
              <View key={card.id} style={[styles.card, index > 0 && styles.line]}>
                {editing === card.id ? (
                  <View style={styles.words}>
                    <CardForm
                      start={card}
                      onSave={(text) => change(editCard(card.id, text))}
                      onCancel={() => setEditing(null)}
                      onRemove={() => setRemoving(card)}
                    />
                  </View>
                ) : (
                  <>
                    <View style={[styles.words, !compact && styles.sides]}>
                      <AppText variant="bodyLg" style={!compact && styles.side}>
                        {card.front}
                      </AppText>
                      <AppText style={[styles.back, !compact && styles.side]}>{card.back}</AppText>
                    </View>
                    <SmallButton label="Edit" about={card.front} onPress={() => setEditing(card.id)} />
                  </>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {removing !== null && (
        <RemoveDialog
          line={
            removing === 'set'
              ? `"${set.title}" and all its cards will be gone.`
              : `"${removing.front}" will leave this set.`
          }
          onKeep={() => setRemoving(null)}
          onRemove={remove}
        />
      )}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  list: {
    paddingHorizontal: space[6],
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  listCompact: { paddingHorizontal: space[4], borderRadius: radius.lg },
  card: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3] },
  line: { borderTopWidth: 1.5, borderColor: colors.borderSubtle },
  words: { flex: 1 },
  sides: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  side: { flex: 1 },
  back: { fontFamily: fonts.bodyStrong, color: colors.textSecondary },
});
