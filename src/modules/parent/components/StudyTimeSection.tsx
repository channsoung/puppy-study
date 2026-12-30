import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { SmallButton } from '@/components/SmallButton';
import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { addStudyTime, getStudyEntries, shortenSession, type StudyEntry } from '@/database/repositories/rewards';
import type { Database } from '@/database/types';
import { describeDay } from '@/modules/activities/when';
import { useFocusStore } from '@/modules/focus/store';
import { selectToday, useProgressStore } from '@/modules/rewards/store';
import { colors, fonts, space } from '@/theme';

import { ADDED_MINUTES, stepMinutes } from '../rules';
import { Step } from './Step';

const SHOWN = 4;

/** Fixes a timer that was left running, or adds study time without the timer. For the last 7 days. */
export function StudyTimeSection() {
  const today = useProgressStore(selectToday);
  const days = useProgressStore((state) => state.days);
  const subjects = useFocusStore((state) => state.subjects);
  const [entries, setEntries] = useState<StudyEntry[]>([]);
  const [all, setAll] = useState(false);
  const [editing, setEditing] = useState<{ id: number; minutes: number } | null>(null);
  const [adding, setAdding] = useState<{ date: string; subjectId: string; minutes: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // The days change after every session and correction.
  useEffect(() => {
    const from = days[0]?.date;
    if (!from) return;
    let current = true;
    inOrder(async () => getStudyEntries(await getDatabase(), from, today))
      .then((found) => {
        if (current) setEntries(found);
      })
      .catch((error: unknown) => console.warn('Could not read the study time', error));
    return () => {
      current = false;
    };
  }, [days, today]);

  const change = async (action: (db: Database) => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await inOrder(async () => action(await getDatabase()));
      await useProgressStore.getState().refresh();
      setEditing(null);
      setAdding(null);
      setFailed(false);
    } catch (error) {
      console.error('Could not change the study time', error);
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <View style={styles.root}>
      <AppText variant="h2">Correct study time</AppText>
      <AppText tone="secondary">
        Making a session shorter keeps its coins, level, and badges. Time you add earns them as usual.
      </AppText>
      {failed && <AppText accessibilityLiveRegion="polite">That didn&apos;t save. Please try again.</AppText>}

      {entries.slice(0, all ? undefined : SHOWN).map((entry) => {
        const { id, date, subject, minutes } = entry;
        const about = `${subject}, ${describeDay(date, today)}`;
        const open = editing?.id === id ? editing : null;
        return (
          <View key={id} style={styles.entry}>
            <View style={styles.row}>
              <View style={styles.words}>
                <AppText variant="bodyLg">{subject}</AppText>
                <AppText tone="secondary">
                  {describeDay(date, today)}, {minutes} min
                </AppText>
              </View>
              {!open && (
                <SmallButton
                  label="Correct"
                  about={about}
                  disabled={busy}
                  onPress={() => {
                    setAdding(null);
                    setEditing({ id, minutes });
                  }}
                />
              )}
            </View>
            {open && (
              <>
                <Minutes
                  value={open.minutes}
                  min={0}
                  max={minutes}
                  onChange={(next) => setEditing({ id, minutes: next })}
                />
                <View style={styles.row}>
                  <Button
                    label={open.minutes === 0 ? 'Remove it' : 'Save'}
                    disabled={busy || open.minutes === minutes}
                    onPress={() => void change((db) => shortenSession(db, id, open.minutes))}
                  />
                  <Button variant="secondary" label="Cancel" onPress={() => setEditing(null)} />
                </View>
              </>
            )}
          </View>
        );
      })}
      {entries.length > SHOWN && (
        <View style={styles.row}>
          <SmallButton label={all ? 'Show fewer' : `Show all ${entries.length}`} onPress={() => setAll(!all)} />
        </View>
      )}

      {adding ? (
        <View style={styles.entry}>
          <AppText variant="bodyLg">Add study time</AppText>
          <View accessibilityRole="radiogroup" accessibilityLabel="Day" style={styles.chips}>
            {[...days].reverse().map(({ date }) => (
              <Chip
                key={date}
                role="radio"
                label={describeDay(date, today)}
                on={date === adding.date}
                onPress={() => setAdding({ ...adding, date })}
              />
            ))}
          </View>
          <View accessibilityRole="radiogroup" accessibilityLabel="Subject" style={styles.chips}>
            {subjects.map(({ id, name }) => (
              <Chip
                key={id}
                role="radio"
                label={name}
                on={id === adding.subjectId}
                onPress={() => setAdding({ ...adding, subjectId: id })}
              />
            ))}
          </View>
          <Minutes
            value={adding.minutes}
            {...ADDED_MINUTES}
            onChange={(minutes) => setAdding({ ...adding, minutes })}
          />
          <View style={styles.row}>
            <Button
              label="Add time"
              disabled={busy}
              onPress={() => void change((db) => addStudyTime(db, adding, Date.now()))}
            />
            <Button variant="secondary" label="Cancel" onPress={() => setAdding(null)} />
          </View>
        </View>
      ) : (
        <View style={styles.row}>
          <Button
            variant="secondary"
            label="Add study time"
            onPress={() => {
              setEditing(null);
              setAdding({ date: today, subjectId: subjects[0]?.id ?? 'other', minutes: 15 });
            }}
          />
        </View>
      )}
    </View>
  );
}

function Minutes({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (minutes: number) => void;
}) {
  const lower = stepMinutes(value, -1, min, max);
  const higher = stepMinutes(value, 1, min, max);
  return (
    <View style={styles.row}>
      <Step sign="−" label="Fewer minutes" disabled={lower === value} onPress={() => onChange(lower)} />
      <AppText accessibilityLiveRegion="polite" style={styles.value}>
        {value} min
      </AppText>
      <Step sign="+" label="More minutes" disabled={higher === value} onPress={() => onChange(higher)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3] },
  entry: { gap: space[3], paddingTop: space[3], borderTopWidth: 1.5, borderColor: colors.borderSubtle },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  words: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  value: { width: 84, textAlign: 'center', fontFamily: fonts.heading, fontSize: 19, lineHeight: 26 },
});
