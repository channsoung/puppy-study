import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceTile } from '@/components/ChoiceTile';
import { useLayout } from '@/components/useLayout';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { SESSION_MINUTES } from '@/modules/focus/session';
import { useFocusStore } from '@/modules/focus/store';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { colors, fonts, radius, space } from '@/theme';

const PER_ROW = 3;

export default function FocusSetupScreen() {
  const router = useRouter();
  const { portrait, content } = useLayout();
  const subjects = useFocusStore((state) => state.subjects);
  const start = useFocusStore((state) => state.start);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id);
  const [minutes, setMinutes] = useState<number>(15);
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);

  const subject = subjects.find(({ id }) => id === subjectId);
  const rows = Array.from({ length: Math.ceil(subjects.length / PER_ROW) }, (_, row) =>
    subjects.slice(row * PER_ROW, (row + 1) * PER_ROW),
  );

  const begin = async () => {
    if (!subject) return;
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
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: content.top, paddingRight: content.right, paddingBottom: content.bottom, paddingLeft: content.left },
      ]}
    >
      <AppText variant="h1">Ready to focus?</AppText>
      <View style={[styles.columns, { flexDirection: portrait ? 'column' : 'row' }]}>
        <View style={[styles.side, portrait ? styles.sidePortrait : styles.sideLandscape]}>
          <View style={styles.floor} />
          <View style={[styles.hint, portrait && styles.hintPortrait]}>
            <AppText variant="bodyLg">Pick one thing. I&apos;ll sit with you the whole time.</AppText>
          </View>
          <PuppyAvatar activity="curious" size={portrait ? 250 : 290} />
        </View>

        <View style={styles.choices}>
          <View style={styles.group}>
            <AppText variant="h2">What are you studying?</AppText>
            <View accessibilityRole="radiogroup" style={styles.grid}>
              {rows.map((row) => (
                <View key={row[0]?.id} style={styles.row}>
                  {row.map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={item.name}
                      selected={item.id === subjectId}
                      onPress={() => setSubjectId(item.id)}
                      height={portrait ? 122 : 146}
                      background={subjectColor(item.color)}
                    >
                      <SubjectIcon icon={item.icon} size={34} />
                      <AppText variant="bodyLg">{item.name}</AppText>
                    </ChoiceTile>
                  ))}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.group}>
            <AppText variant="h2">For how long?</AppText>
            <View accessibilityRole="radiogroup" style={styles.row}>
              {SESSION_MINUTES.map((value) => (
                <ChoiceTile
                  key={value}
                  label={`${value} minutes`}
                  selected={value === minutes}
                  onPress={() => setMinutes(value)}
                  height={portrait ? 98 : 116}
                  background={value === minutes ? colors.selected : colors.surface}
                  outline={colors.borderSubtle}
                >
                  <View style={styles.duration}>
                    <AppText style={styles.number}>{value}</AppText>
                    <AppText>min</AppText>
                  </View>
                </ChoiceTile>
              ))}
            </View>
          </View>

          <View style={styles.footer}>
            <AppText variant="bodyLg" style={styles.summary}>
              {failed ? "That didn't start. Please try again." : subject && `${subject.name} for ${minutes} minutes`}
            </AppText>
            <Button label="Start" disabled={!subject || starting} onPress={() => void begin()} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, gap: space[4] },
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
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, backgroundColor: '#E6BF92' },
  hint: { padding: space[5], borderRadius: radius.lg, backgroundColor: colors.surfaceElevated },
  hintPortrait: { flexShrink: 1, maxWidth: 330 },
  choices: { flex: 1, justifyContent: 'space-between', gap: space[5] },
  group: { gap: space[3] },
  grid: { gap: space[3] },
  row: { flexDirection: 'row', gap: space[3] },
  duration: { alignItems: 'center' },
  number: { fontFamily: fonts.headingHeavy, fontSize: 36, lineHeight: 40 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[5] },
  summary: { flexShrink: 1 },
});
