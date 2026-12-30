import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { SmallButton } from '@/components/SmallButton';
import { useCompact } from '@/components/useLayout';
import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { getStudyDays, type StudyDay } from '@/database/repositories/rewards';
import { fromLocalDate, WEEKDAYS } from '@/modules/activities/when';
import { colors, fonts, radius, space } from '@/theme';

import { getMonthName, getWeeks, moveMonth, toMonth } from '../month';
import { selectToday, useProgressStore } from '../store';
import { PawIcon } from './icons';

const minutesText = (minutes: number) => `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;

/** Shows the days with study time. Days without any are plain, never marked as missed. */
export function MonthCalendar() {
  const compact = useCompact();
  const today = useProgressStore(selectToday);
  const goal = useProgressStore((state) => state.rules.dailyGoalMinutes);
  const recent = useProgressStore((state) => state.days);
  const [month, setMonth] = useState(toMonth(today));
  const [chosen, setChosen] = useState(today);
  const [study, setStudy] = useState<{ days: Map<string, StudyDay>; first: string | null }>({
    days: new Map(),
    first: null,
  });

  // Reads again after each session or correction, which replaces the recent days.
  useEffect(() => {
    let current = true;
    inOrder(async () => getStudyDays(await getDatabase(), `${month}-01`, `${month}-31`))
      .then((found) => {
        if (current) setStudy(found);
      })
      .catch((error: unknown) => console.warn('Could not read the month', error));
    return () => {
      current = false;
    };
  }, [month, recent]);

  const go = (by: 1 | -1) => {
    const next = moveMonth(month, by);
    setMonth(next);
    setChosen(next === toMonth(today) ? today : '');
  };
  const day = study.days.get(chosen);
  const date = chosen && fromLocalDate(chosen);
  const name = date ? (chosen === today ? 'Today' : `${WEEKDAYS[date.getDay()]} ${date.getDate()}`) : '';

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <AppText variant="h2" accessibilityLiveRegion="polite">
          {getMonthName(month)}
        </AppText>
        <View style={styles.buttons}>
          <SmallButton
            label="Back"
            about="a month"
            disabled={month <= toMonth(study.first ?? today)}
            onPress={() => go(-1)}
          />
          <SmallButton label="Next" about="month" disabled={month >= toMonth(today)} onPress={() => go(1)} />
        </View>
      </View>
      <View style={styles.grid}>
        <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {WEEKDAYS.map((weekday) => (
            <AppText key={weekday} variant="caption" tone="secondary" style={styles.weekday}>
              {weekday.slice(0, 3)}
            </AppText>
          ))}
        </View>
        {getWeeks(month).map((week, index) => (
          <View key={index} style={styles.week}>
            {week.map((cell, place) => {
              if (cell === null) return <View key={place} style={styles.cell} />;
              const minutes = study.days.get(cell)?.minutes ?? 0;
              const future = cell > today;
              const number = Number(cell.slice(8));
              return (
                <Pressable
                  key={cell}
                  accessibilityRole="button"
                  accessibilityLabel={`${WEEKDAYS[place]} ${number}, ${minutes > 0 ? minutesText(minutes) : 'no study time'}${minutes >= goal ? ', goal reached' : ''}`}
                  accessibilityState={{ selected: cell === chosen, disabled: future }}
                  disabled={future}
                  onPress={() => setChosen(cell)}
                  style={[
                    styles.cell,
                    styles.day,
                    compact && styles.dayCompact,
                    minutes > 0 && styles.studied,
                    cell === chosen && styles.chosen,
                  ]}
                >
                  <AppText style={[cell === today && styles.strong, future && styles.future]}>{number}</AppText>
                  <View style={styles.mark}>
                    {minutes >= goal && <PawIcon size={compact ? 14 : 18} filled />}
                    {minutes > 0 && minutes < goal && <View style={styles.dot} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.details}>
        <AppText variant="bodyLg" accessibilityLiveRegion="polite">
          {!name
            ? 'Tap a day to see what you did.'
            : day
              ? `${name}: ${minutesText(day.minutes)}`
              : `${name}: a day without study time.`}
        </AppText>
        {day && (
          <AppText tone="secondary">
            {day.subjects.map((subject) => `${subject.name} ${subject.minutes} min`).join(', ')}
          </AppText>
        )}
        <AppText variant="caption" tone="secondary">
          A paw means you reached your goal of {goal} minutes.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buttons: { flexDirection: 'row', gap: space[2] },
  grid: { gap: space[1] },
  week: { flexDirection: 'row', gap: space[1] },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1 },
  day: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayCompact: { height: 46, borderRadius: radius.sm },
  studied: { backgroundColor: '#FBE9C6' },
  chosen: { borderColor: colors.textPrimary },
  strong: { fontFamily: fonts.bodyStrong, textDecorationLine: 'underline' },
  future: { opacity: 0.4 },
  mark: { height: 18, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  details: { minHeight: 72, gap: space[1] },
});
