import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { ScreenScroll } from '@/components/ScreenScroll';
import { SmallButton } from '@/components/SmallButton';
import { useCompact, useLayout } from '@/components/useLayout';
import type { Task } from '@/database/repositories/tasks';
import { TaskForm } from '@/modules/activities/components/TaskForm';
import { useTaskStore } from '@/modules/activities/store';
import { describeWhen, getMovedPosition, isDone, sortTasks } from '@/modules/activities/when';
import { PuppyAvatar } from '@/modules/companion/components/PuppyAvatar';
import { useFocusStore } from '@/modules/focus/store';
import { subjectColor } from '@/modules/focus/subjects';
import { selectToday, useProgressStore } from '@/modules/rewards/store';
import { colors, fonts, radius, space } from '@/theme';

export default function ActivitiesScreen() {
  const router = useRouter();
  const { portrait, compact } = useLayout();
  const today = useProgressStore(selectToday);
  const { tasks, add, edit, place, setDone, remove } = useTaskStore();
  const [editing, setEditing] = useState<number | null>(null);
  const [ordering, setOrdering] = useState(false);
  const [removing, setRemoving] = useState<Task | null>(null);
  const [failed, setFailed] = useState(false);

  const { open, done, later } = sortTasks(tasks, today);
  const shown = [...open, ...done];
  // With fewer than two things there is no order to change.
  const moving = ordering && open.length > 1;
  const line =
    open.length === 0
      ? 'All clear. Shall we play?'
      : `${open.length === 1 ? '1 thing' : `${open.length} things`} left. One at a time is fine.`;

  const change = async (saving: Promise<boolean>) => {
    const saved = await saving;
    setFailed(!saved);
    return saved;
  };
  const move = (id: number, by: 1 | -1) => {
    const position = getMovedPosition(open, id, by);
    if (position !== null) void change(place(id, position));
  };

  const row = (task: Task, index: number) => {
    if (editing === task.id) {
      return (
        <View key={task.id} style={[styles.editing, index > 0 && styles.line]}>
          <TaskForm
            start={task}
            placeholder="What do you need to do?"
            today={today}
            onSave={async (draft) => {
              const saved = await change(edit(task.id, draft));
              if (saved) setEditing(null);
              return saved;
            }}
            onCancel={() => setEditing(null)}
            onRemove={() => setRemoving(task)}
          />
        </View>
      );
    }
    const ticked = isDone(task, today);
    const waiting = later.includes(task);
    return (
      <TaskRow
        key={task.id}
        task={task}
        today={today}
        ticked={ticked}
        line={index > 0}
        onTick={waiting ? undefined : () => void change(setDone(task.id, !ticked))}
      >
        {moving && !ticked && !waiting ? (
          <>
            <SmallButton label="Up" about={task.title} disabled={index === 0} onPress={() => move(task.id, -1)} />
            <SmallButton
              label="Down"
              about={task.title}
              disabled={index === open.length - 1}
              onPress={() => move(task.id, 1)}
            />
          </>
        ) : ticked && task.repeatDays === 0 ? (
          <SmallButton label="Clear" about={task.title} onPress={() => void change(remove(task.id))} />
        ) : (
          <>
            {!ticked && !waiting && (
              <SmallButton
                label="Study this"
                about={task.title}
                onPress={() => router.navigate({ pathname: '/focus', params: { subject: task.subjectId } })}
              />
            )}
            <SmallButton label="Edit" about={task.title} onPress={() => setEditing(task.id)} />
          </>
        )}
      </TaskRow>
    );
  };

  return (
    <ScreenScroll title="To do">
      <TaskForm placeholder="What do you need to do?" today={today} onSave={(draft) => change(add(draft))} />
      {failed && <AppText accessibilityLiveRegion="polite">That didn&apos;t save. Please try again.</AppText>}

      <View style={styles.section}>
        <View style={styles.header}>
          <AppText variant="h2">Today</AppText>
          {open.length > 1 && (
            <SmallButton label={moving ? 'Done moving' : 'Change order'} onPress={() => setOrdering(!moving)} />
          )}
        </View>
        <View style={[styles.list, compact && styles.listCompact]}>
          {shown.length === 0 && (
            <AppText variant="bodyLg" style={styles.empty}>
              Nothing to do right now. Add something above when you&apos;re ready.
            </AppText>
          )}
          {shown.map(row)}
        </View>
      </View>

      {later.length > 0 && (
        <View style={styles.section}>
          <AppText variant="h2">Another day</AppText>
          <View style={[styles.list, compact && styles.listCompact]}>{later.map(row)}</View>
        </View>
      )}

      <View style={styles.puppy}>
        <PuppyAvatar activity={open.length > 0 ? 'idle' : 'happy'} size={compact ? 96 : portrait ? 150 : 130} />
        <AppText variant="bodyLg" style={styles.words}>
          {line}
        </AppText>
      </View>

      {removing && (
        <Dialog onClose={() => setRemoving(null)} maxWidth={460}>
          <AppText variant="h1" style={styles.center}>
            Remove this?
          </AppText>
          <AppText variant="bodyLg" style={styles.center}>
            {removing.repeatDays > 0
              ? `"${removing.title}" won't come back on other days.`
              : `"${removing.title}" will leave your list.`}
          </AppText>
          <Button label="Keep it" onPress={() => setRemoving(null)} />
          <Button
            variant="secondary"
            label="Yes, remove"
            onPress={() => {
              setRemoving(null);
              setEditing(null);
              void change(remove(removing.id));
            }}
          />
        </Dialog>
      )}
    </ScreenScroll>
  );
}

function TaskRow({
  task,
  today,
  ticked,
  line,
  onTick,
  children,
}: {
  task: Task;
  today: string;
  ticked: boolean;
  line: boolean;
  /** Missing for a task that is for another day. */
  onTick?: () => void;
  children: React.ReactNode;
}) {
  const compact = useCompact();
  const subject = useFocusStore((state) => state.subjects.find(({ id }) => id === task.subjectId));
  const when = describeWhen(task, today);
  return (
    <View style={[styles.task, compact && styles.taskCompact, line && styles.line]}>
      {onTick && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={task.title}
          accessibilityState={{ checked: ticked }}
          onPress={onTick}
          style={[styles.check, compact && styles.checkCompact]}
        >
          <Svg width={compact ? 32 : 40} height={compact ? 32 : 40} viewBox="0 0 40 40">
            <Circle
              cx={20}
              cy={20}
              r={17}
              fill={ticked ? colors.success : colors.surfaceElevated}
              stroke={colors.outline}
              strokeWidth={2.5}
            />
            {ticked && (
              <Path
                d="M12 20.5 l6 6 L29 14"
                fill="none"
                stroke={colors.textPrimary}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </Svg>
        </Pressable>
      )}
      <View
        style={[
          styles.words,
          compact && styles.wordsCompact,
          !onTick && styles.wordsWaiting,
          compact && !onTick && styles.wordsWaitingCompact,
        ]}
      >
        <AppText variant="bodyLg" style={ticked && styles.done}>
          {task.title}
        </AppText>
        {when !== null && <AppText tone="secondary">{when}</AppText>}
      </View>
      {subject && (
        <View
          style={[
            styles.tag,
            compact && styles.tagCompact,
            compact && !onTick && styles.tagWaiting,
            { backgroundColor: subjectColor(subject.color) },
          ]}
        >
          <AppText style={styles.strong}>{subject.name}</AppText>
        </View>
      )}
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  strong: { fontFamily: fonts.bodyStrong },
  center: { textAlign: 'center' },
  section: { gap: space[3] },
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  list: {
    paddingHorizontal: space[6],
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  listCompact: { paddingLeft: space[2], paddingRight: space[3], borderRadius: radius.lg },
  empty: { paddingVertical: space[10], textAlign: 'center' },
  editing: { paddingVertical: space[4] },
  task: { minHeight: 80, paddingVertical: space[3], flexDirection: 'row', alignItems: 'center', gap: space[3] },
  /** The subject and buttons go below the words. */
  taskCompact: { minHeight: 0, flexWrap: 'wrap', paddingVertical: space[2], columnGap: space[2], rowGap: space[1] },
  line: { borderTopWidth: 1.5, borderColor: colors.borderSubtle },
  check: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  checkCompact: { width: 44, height: 44 },
  words: { flex: 1 },
  wordsCompact: { flexBasis: '70%' },
  wordsWaiting: { paddingLeft: space[2] },
  /** Leaves no room beside it, so the subject and buttons share the next line. */
  wordsWaitingCompact: { flexBasis: '100%' },
  done: { textDecorationLine: 'line-through' },
  tag: { paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.full },
  tagCompact: { marginLeft: 52, marginRight: 'auto', paddingVertical: 2 },
  tagWaiting: { marginLeft: space[2] },
  actions: { flexDirection: 'row', gap: space[2] },
  puppy: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
});
