import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { subjectColor } from '@/modules/focus/subjects';
import { ACHIEVEMENTS } from '@/modules/rewards/achievements';
import { BadgeIcon, PawIcon } from '@/modules/rewards/components/icons';
import { MonthCalendar } from '@/modules/rewards/components/MonthCalendar';
import { selectMinutesToday, useProgressStore } from '@/modules/rewards/store';
import { colors, fonts, radius, space } from '@/theme';

const PAWS = [1, 2, 3, 4, 5, 6];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function dayName(localDate: string): string {
  const [year = 0, month = 1, day = 1] = localDate.split('-').map(Number);
  return DAY_NAMES[new Date(year, month - 1, day).getDay()] ?? '';
}

export default function ProgressScreen() {
  const { portrait, compact } = useLayout();
  const { days, sessionsToday, subjects, badgeIds, rules } = useProgressStore();
  const today = useProgressStore(selectMinutesToday);

  const goal = rules.dailyGoalMinutes;
  const goalLine = today >= goal ? `You reached your ${goal} minute goal` : `${today} of ${goal} minutes`;
  const chartHeight = compact ? 110 : portrait ? 150 : 190;
  const tallest = Math.max(30, ...days.map(({ minutes }) => minutes));
  const mostStudied = subjects[0]?.minutes ?? 1;

  return (
    <ScreenScroll title="Your progress">
      <View style={[styles.columns, compact && styles.columnsCompact, { flexDirection: portrait ? 'column' : 'row' }]}>
        <View
          style={[
            styles.today,
            portrait ? styles.todayPortrait : styles.todayLandscape,
            compact && styles.todayCompact,
          ]}
        >
          <AppText variant="h2">Today</AppText>
          <View accessible accessibilityLabel={`${plural(today, 'minute')} today`} style={styles.minutes}>
            <AppText style={[styles.minutesNumber, compact && styles.minutesCompact]}>{today}</AppText>
            <AppText variant="bodyLg" style={!compact && styles.minutesWord}>
              {today === 1 ? 'minute' : 'minutes'}
            </AppText>
          </View>
          <View accessible accessibilityLabel={goalLine} style={[styles.paws, compact && styles.pawsCompact]}>
            {PAWS.map((paw) => (
              <PawIcon key={paw} size={compact ? 26 : 40} filled={today >= (goal / PAWS.length) * paw} />
            ))}
          </View>
          <AppText variant="bodyLg">{goalLine}</AppText>
          <AppText style={styles.sessions}>
            {sessionsToday > 0
              ? `${plural(sessionsToday, 'session')} finished`
              : "Every little step counts. Start when you're ready."}
          </AppText>
          <View style={[portrait ? styles.puppyPortrait : styles.puppyLandscape, compact && styles.puppyCompact]}>
            <PuppyAvatar activity="happy" size={compact ? 96 : portrait ? 210 : 250} />
          </View>
        </View>

        <View style={styles.week}>
          <View style={styles.section}>
            <AppText variant="h2">Last 7 days</AppText>
            <View style={[styles.chart, compact && styles.chartCompact]}>
              {days.map(({ date, minutes }, index) => {
                const isToday = index === days.length - 1;
                const name = isToday ? 'Today' : dayName(date);
                return (
                  <View
                    key={date}
                    accessible
                    accessibilityLabel={`${name}, ${plural(minutes, 'minute')}`}
                    style={styles.day}
                  >
                    <AppText>{minutes}</AppText>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(8, (minutes / tallest) * chartHeight),
                          backgroundColor: isToday ? colors.primary : colors.info,
                        },
                      ]}
                    />
                    <AppText style={isToday && styles.strong}>{name}</AppText>
                  </View>
                );
              })}
            </View>
            <AppText tone="secondary">Minutes each day</AppText>
          </View>

          <View style={styles.section}>
            <AppText variant="h2">What you studied</AppText>
            {subjects.length === 0 && <AppText>Your subjects will show here after a session.</AppText>}
            {subjects.map((subject) => (
              <View
                key={subject.id}
                accessible
                accessibilityLabel={`${subject.name}, ${plural(subject.minutes, 'minute')}`}
                style={styles.subject}
              >
                <AppText style={[styles.subjectName, styles.strong]}>{subject.name}</AppText>
                <View style={styles.subjectTrack}>
                  <View
                    style={[
                      styles.subjectBar,
                      {
                        width: `${(subject.minutes / mostStudied) * 100}%`,
                        backgroundColor: subjectColor(subject.color),
                      },
                    ]}
                  />
                </View>
                <AppText style={styles.subjectMinutes}>{subject.minutes} min</AppText>
              </View>
            ))}
          </View>
        </View>
      </View>

      <MonthCalendar />

      <View style={styles.section}>
        <AppText variant="h2">Badges</AppText>
        <View style={styles.badges}>
          {ACHIEVEMENTS.map(({ id, name, how, icon }) => {
            const earned = badgeIds.includes(id);
            return (
              <View
                key={id}
                accessible
                accessibilityLabel={`${name}. ${earned ? 'Earned' : 'Not yet earned'}. ${how}`}
                style={[styles.badge, { width: portrait ? '31%' : '15%' }]}
              >
                <BadgeIcon icon={icon} size={compact ? 54 : 72} earned={earned} />
                <AppText style={[styles.center, styles.strong]}>{name}</AppText>
                <AppText variant={compact ? 'caption' : 'body'} tone="secondary" style={styles.center}>
                  {earned ? 'Earned!' : how}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  columns: { gap: space[8] },
  strong: { fontFamily: fonts.bodyStrong },
  center: { textAlign: 'center' },
  section: { gap: space[3] },
  today: { overflow: 'hidden', borderRadius: radius.xxl, backgroundColor: '#F9E7B4', padding: space[8] },
  todayLandscape: { width: '40%', minHeight: 560 },
  todayPortrait: { minHeight: 270 },
  todayCompact: { minHeight: 0, padding: space[4], borderRadius: radius.xl },
  minutesCompact: { fontSize: 48, lineHeight: 56 },
  puppyCompact: { right: 12, top: 12, bottom: undefined },
  minutes: { flexDirection: 'row', alignItems: 'baseline', gap: space[3] },
  minutesNumber: { fontFamily: fonts.headingHeavy, fontSize: 100, lineHeight: 112 },
  minutesWord: { fontSize: 21 },
  paws: { flexDirection: 'row', gap: space[2], marginBottom: space[3] },
  pawsCompact: { gap: space[1], marginBottom: space[2] },
  columnsCompact: { gap: space[6] },
  sessions: { maxWidth: 280, marginTop: space[1] },
  puppyPortrait: { position: 'absolute', right: 26, bottom: 18 },
  puppyLandscape: { flex: 1, alignItems: 'flex-end', justifyContent: 'flex-end', marginTop: space[3] },
  week: { flex: 1, gap: space[6] },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: space[3] },
  chartCompact: { gap: space[1] },
  day: { flex: 1, alignItems: 'center', gap: space[1] },
  bar: { width: '100%', maxWidth: 52, borderRadius: radius.md },
  subject: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  subjectName: { width: 90 },
  subjectTrack: { flex: 1 },
  subjectBar: {
    height: 20,
    minWidth: 12,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'rgba(148, 102, 75, 0.35)',
  },
  subjectMinutes: { width: 68, textAlign: 'right' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space[5] },
  badge: { alignItems: 'center', gap: space[1] },
});
