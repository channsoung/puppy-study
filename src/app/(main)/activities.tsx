import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useLayout } from '@/components/useLayout';
import { MAX_TASK_LENGTH } from '@/database/repositories/tasks';
import { cleanTaskTitle, useTaskStore } from '@/modules/activities/store';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { useFocusStore } from '@/modules/focus/store';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { colors, fonts, radius, space } from '@/theme';

export default function ActivitiesScreen() {
  const router = useRouter();
  const { portrait, compact } = useLayout();
  const subjects = useFocusStore((state) => state.subjects);
  const { tasks, add, setDone, clear } = useTaskStore();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);

  const open = tasks.filter(({ done }) => !done).length;
  const line = open === 0 ? 'All clear. Shall we play?' : `${open === 1 ? '1 thing' : `${open} things`} left. One at a time is fine.`;

  const change = async (saving: Promise<boolean>) => {
    const saved = await saving;
    setFailed(!saved);
    return saved;
  };

  const submit = async () => {
    if (adding || cleanTaskTitle(title) === null) return;
    setAdding(true);
    if (await change(add(title, subjectId))) setTitle('');
    setAdding(false);
  };

  return (
    <ScreenScroll title="To do">
      <View style={styles.form}>
        <View style={styles.row}>
          <NameField
            accessibilityLabel="New task"
            autoCapitalize="sentences"
            placeholder="What do you need to do?"
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={() => void submit()}
            maxLength={MAX_TASK_LENGTH}
            style={[styles.field, compact && styles.fieldCompact]}
          />
          <Button label="Add" disabled={adding || cleanTaskTitle(title) === null} onPress={() => void submit()} />
        </View>
        <View accessibilityRole="radiogroup" style={styles.subjects}>
          {subjects.map(({ id, name, icon, color }) => (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={name}
              accessibilityState={{ checked: id === subjectId }}
              onPress={() => setSubjectId(id)}
              style={[
                styles.subject,
                { backgroundColor: subjectColor(color), borderColor: id === subjectId ? colors.textPrimary : 'transparent' },
              ]}
            >
              <SubjectIcon icon={icon} size={22} />
              <AppText style={styles.strong}>{name}</AppText>
            </Pressable>
          ))}
        </View>
        {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}
      </View>

      <View style={[styles.list, compact && styles.listCompact]}>
        {tasks.length === 0 && (
          <AppText variant="bodyLg" style={styles.empty}>
            Nothing to do right now. Add something above when you&apos;re ready.
          </AppText>
        )}
        {tasks.map((task, index) => {
          const subject = subjects.find(({ id }) => id === task.subjectId);
          return (
            <View key={task.id} style={[styles.task, index > 0 && styles.line, compact && styles.taskCompact]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={task.title}
                accessibilityState={{ checked: task.done }}
                onPress={() => void change(setDone(task.id, !task.done))}
                style={styles.check}
              >
                <Svg width={40} height={40} viewBox="0 0 40 40">
                  <Circle cx={20} cy={20} r={17} fill={task.done ? colors.success : colors.surfaceElevated} stroke={colors.outline} strokeWidth={2.5} />
                  {task.done && (
                    <Path d="M12 20.5 l6 6 L29 14" fill="none" stroke={colors.textPrimary} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </Svg>
              </Pressable>
              <AppText variant="bodyLg" style={[styles.title, compact && styles.titleCompact, task.done && styles.done]}>
                {task.title}
              </AppText>
              {subject && (
                <View style={[styles.tag, compact && styles.tagCompact, { backgroundColor: subjectColor(subject.color) }]}>
                  <AppText style={styles.strong}>{subject.name}</AppText>
                </View>
              )}
              {task.done ? (
                <SmallButton label="Clear" about={task.title} onPress={() => void change(clear(task.id))} />
              ) : (
                <SmallButton
                  label="Study this"
                  about={task.title}
                  onPress={() => router.navigate({ pathname: '/focus', params: { subject: task.subjectId } })}
                />
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.puppy}>
        <PuppyAvatar activity={open ? 'idle' : 'happy'} size={portrait ? 150 : 130} />
        <AppText variant="bodyLg" style={styles.title}>
          {line}
        </AppText>
      </View>
    </ScreenScroll>
  );
}

function SmallButton({ label, about, onPress }: { label: string; about: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${about}`} onPress={onPress} style={styles.small}>
      <AppText style={styles.strong}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strong: { fontFamily: fonts.bodyStrong },
  form: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  field: { flex: 1, minWidth: 0 },
  fieldCompact: { fontSize: 17, paddingHorizontal: space[4] },
  subjects: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  subject: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2.5,
  },
  list: {
    paddingHorizontal: space[6],
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  empty: { paddingVertical: space[10], textAlign: 'center' },
  task: { minHeight: 80, paddingVertical: space[3], flexDirection: 'row', alignItems: 'center', gap: space[3] },
  listCompact: { paddingHorizontal: space[4] },
  /** The subject and button go below the words. */
  taskCompact: { flexWrap: 'wrap', rowGap: space[1] },
  titleCompact: { flexBasis: '70%' },
  tagCompact: { marginLeft: 60, marginRight: 'auto' },
  line: { borderTopWidth: 1.5, borderColor: colors.borderSubtle },
  check: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
  tag: { paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.full },
  small: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  puppy: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
});
