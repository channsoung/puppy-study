import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceTile } from '@/components/ChoiceTile';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { SESSION_MINUTES } from '@/modules/focus/session';
import { useFocusStore } from '@/modules/focus/store';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { fitsToday, getAllowedMinutes } from '@/modules/rewards/rules';
import { selectMinutesToday, useProgressStore } from '@/modules/rewards/store';
import { colors, fonts, radius, space } from '@/theme';

const PER_ROW = 3;

export default function FocusSetupScreen() {
  const router = useRouter();
  const { portrait, compact } = useLayout();
  const subjects = useFocusStore((state) => state.subjects);
  const start = useFocusStore((state) => state.start);
  /** Set when the child chose "Study this" on a task. */
  const { subject: asked } = useLocalSearchParams<{ subject?: string }>();
  const [subjectId, setSubjectId] = useState((subjects.find(({ id }) => id === asked) ?? subjects[0])?.id);
  const [choice, setChoice] = useState<number | 'stopwatch'>(15);
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);

  const subject = subjects.find(({ id }) => id === subjectId);
  const rules = useProgressStore((state) => state.rules);
  const minutesToday = useProgressStore(selectMinutesToday);
  // The stopwatch switches off together with the shortest timer.
  const canStopwatch = fitsToday(SESSION_MINUTES[0], minutesToday, rules);
  const stopwatch = choice === 'stopwatch' && canStopwatch;
  const minutes = stopwatch
    ? null
    : getAllowedMinutes(choice === 'stopwatch' ? 0 : choice, SESSION_MINUTES, minutesToday, rules) || null;
  const ready = subject !== undefined && (stopwatch || minutes !== null);

  const rows = Array.from({ length: Math.ceil(subjects.length / PER_ROW) }, (_, row) =>
    subjects.slice(row * PER_ROW, (row + 1) * PER_ROW),
  );

  const begin = async () => {
    if (!ready) return;
    setStarting(true);
    setFailed(false);
    if (await start(subject.id, minutes)) {
      router.replace('/session/active');
    } else {
      setFailed(true);
      setStarting(false);
    }
  };

  return (
    <ScreenScroll title="Ready to focus?">
      <View style={[styles.columns, compact && styles.columnsCompact, { flexDirection: portrait ? 'column' : 'row' }]}>
        <View
          style={[styles.side, compact ? styles.sideCompact : portrait ? styles.sidePortrait : styles.sideLandscape]}
        >
          <View style={[styles.floor, compact && styles.floorCompact]} />
          <View style={[styles.hint, portrait && styles.hintPortrait, compact && styles.hintCompact]}>
            <AppText variant="bodyLg">Pick one thing. I&apos;ll sit with you the whole time.</AppText>
          </View>
          <PuppyAvatar activity="curious" size={compact ? 104 : portrait ? 250 : 290} />
        </View>

        <View style={compact ? styles.choicesCompact : styles.choices}>
          <View style={[styles.group, compact && styles.tight]}>
            <AppText variant="h2">What are you studying?</AppText>
            <View accessibilityRole="radiogroup" style={[styles.grid, compact && styles.tight]}>
              {rows.map((row) => (
                <View key={row[0]?.id} style={[styles.row, compact && styles.tight]}>
                  {row.map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={item.name}
                      selected={item.id === subjectId}
                      onPress={() => setSubjectId(item.id)}
                      height={compact ? 76 : portrait ? 122 : 146}
                      background={subjectColor(item.color)}
                    >
                      <SubjectIcon icon={item.icon} size={compact ? 26 : 34} />
                      <AppText variant="bodyLg">{item.name}</AppText>
                    </ChoiceTile>
                  ))}
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.group, compact && styles.tight]}>
            <AppText variant="h2">For how long?</AppText>
            <View accessibilityRole="radiogroup" style={[styles.row, compact && styles.tight]}>
              {SESSION_MINUTES.map((value) => (
                <ChoiceTile
                  key={value}
                  label={`${value} minutes`}
                  selected={value === minutes}
                  onPress={() => setChoice(value)}
                  disabled={!fitsToday(value, minutesToday, rules)}
                  height={compact ? 62 : portrait ? 98 : 116}
                  background={value === minutes ? colors.selected : colors.surface}
                  outline={colors.borderSubtle}
                >
                  <View style={styles.duration}>
                    <AppText style={[styles.number, compact && styles.numberCompact]}>{value}</AppText>
                    <AppText>min</AppText>
                  </View>
                </ChoiceTile>
              ))}
            </View>
            <View style={styles.row}>
              <ChoiceTile
                label="Stopwatch"
                selected={stopwatch}
                onPress={() => setChoice('stopwatch')}
                disabled={!canStopwatch}
                height={compact ? 48 : 64}
                background={stopwatch ? colors.selected : colors.surface}
                outline={colors.borderSubtle}
              >
                <AppText variant="bodyLg">Stopwatch</AppText>
              </ChoiceTile>
            </View>
          </View>

          <View style={styles.footer}>
            <AppText variant="bodyLg" style={styles.summary}>
              {failed
                ? "That didn't start. Please try again."
                : stopwatch
                  ? subject && `${subject.name}, until you say stop`
                  : minutes === null
                    ? "That's plenty for today. Time to play!"
                    : subject && `${subject.name} for ${minutes} minutes`}
            </AppText>
            <Button label="Start" disabled={!ready || starting} onPress={() => void begin()} />
          </View>
        </View>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  columns: { flexGrow: 1, gap: space[8] },
  side: {
    overflow: 'hidden',
    borderRadius: radius.xxl,
    backgroundColor: colors.wall,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideLandscape: { width: 330, padding: space[6], paddingBottom: space[8] },
  sidePortrait: { height: 300, flexDirection: 'row', paddingHorizontal: space[10] },
  /** Takes the height that is left, so the choices stay together. */
  sideCompact: {
    flexDirection: 'row',
    minHeight: 116,
    maxHeight: 260,
    flexGrow: 1,
    paddingHorizontal: space[4],
    gap: space[3],
    borderRadius: radius.xl,
  },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, backgroundColor: '#E6BF92' },
  floorCompact: { height: 44 },
  hint: { padding: space[5], borderRadius: radius.lg, backgroundColor: colors.surfaceElevated },
  hintPortrait: { flexShrink: 1, maxWidth: 330 },
  hintCompact: { paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: radius.md },
  columnsCompact: { gap: space[5] },
  tight: { gap: space[2] },
  choices: { flex: 1, justifyContent: 'space-between', gap: space[5] },
  choicesCompact: { gap: space[5] },
  group: { gap: space[3] },
  grid: { gap: space[3] },
  row: { flexDirection: 'row', gap: space[3] },
  duration: { alignItems: 'center' },
  number: { fontFamily: fonts.headingHeavy, fontSize: 36, lineHeight: 40 },
  numberCompact: { fontSize: 22, lineHeight: 26 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[5] },
  summary: { flexShrink: 1 },
});
