import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { useCompact } from '@/components/useLayout';
import { MAX_TASK_LENGTH } from '@/database/repositories/tasks';
import { cleanTaskTitle } from '@/modules/activities/store';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { useFocusStore } from '@/modules/focus/store';
import { colors, fonts, radius, space } from '@/theme';

import {
  addRemoteTasks,
  editTask,
  getChildName,
  getChildren,
  getMovedPosition,
  getRemoteTasks,
  type ChildCard,
} from '../family';
import { explain } from '../problems';
import { api, useSyncStore } from '../store';
import { makeTask, inListOrder, type SyncTask } from '../tasks';

interface List extends ChildCard {
  tasks: SyncTask[];
}

/** Every child's to-do list. Changes are saved online at once. */
export function FamilyLists() {
  const on = useSyncStore(({ step }) => step === 'on');
  const isChildDevice = useSyncStore(({ role }) => role === 'child');
  const sync = useSyncStore((state) => state.sync);
  const syncedAt = useSyncStore((state) => state.syncedAt);
  const code = useSyncStore((state) => state.code) ?? '';
  const [lists, setLists] = useState<List[] | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const children = await getChildren(api, code);
      setLists(
        await Promise.all(
          children.map(async (child) => ({
            ...child,
            tasks: (await getRemoteTasks(api, code, child.id)).map(({ task }) => task),
          })),
        ),
      );
      setProblem('');
    } catch (error) {
      console.warn('Could not read the lists', error);
      setProblem(explain(error));
    }
  }, [code]);

  // Loads again after every sync, which also happens when the app is opened.
  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [on, load, syncedAt]);

  if (!on) return null;

  /** Returns false when it was not saved. */
  const change = async (action: () => Promise<unknown>) => {
    setBusy(true);
    let saved = false;
    try {
      await action();
      saved = true;
    } catch (error) {
      console.warn('Could not change the list', error);
    }
    // Brings the change into this device's own list too.
    if (isChildDevice) await sync();
    await load();
    if (!saved) setProblem("That didn't save. Check the connection and try again.");
    setBusy(false);
    return saved;
  };

  return (
    <View style={styles.section}>
      <AppText variant="h2">To-do lists</AppText>
      {problem !== '' && <AppText accessibilityLiveRegion="polite">{problem}</AppText>}
      {lists === null && problem === '' && <AppText>Loading...</AppText>}
      {lists?.length === 0 && (
        <AppText>
          No children yet. On your child&apos;s device, open Parent Zone, turn on Online family, and choose &quot;A
          child studies here&quot;.
        </AppText>
      )}
      {lists?.map((list) => (
        <ChildList key={list.id} list={list} code={code} busy={busy} change={change} />
      ))}
      {lists !== null && lists.length > 0 && (
        <AppText tone="secondary">Other devices show changes the next time the app is opened there.</AppText>
      )}
      {!isChildDevice && (
        <AppText tone="secondary">
          Everything below is for this device only. Set limits and rewards on your child&apos;s own device.
        </AppText>
      )}
    </View>
  );
}

function ChildList({
  list,
  code,
  busy,
  change,
}: {
  list: List;
  code: string;
  busy: boolean;
  change: (action: () => Promise<unknown>) => Promise<boolean>;
}) {
  const compact = useCompact();
  const [editing, setEditing] = useState<string | null>(null);
  const tasks = inListOrder(list.tasks);
  const open = tasks.filter(({ doneAt }) => doneAt === null);
  const edit = (id: string, values: Parameters<typeof editTask>[4]) =>
    change(() => editTask(api, code, list.id, id, values, Date.now()));
  const move = (id: string, by: 1 | -1) => {
    const position = getMovedPosition(list.tasks, id, by);
    if (position !== null) void edit(id, { position });
  };

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <AppText variant="h2">{getChildName(list)}</AppText>
      <TaskForm
        key={`new-${list.id}`}
        button="Add"
        busy={busy}
        onSave={(title, subjectId) =>
          change(() => addRemoteTasks(api, code, list.id, [makeTask(title, subjectId, list.tasks, Date.now())]))
        }
      />
      {tasks.length === 0 && <AppText>Nothing on the list.</AppText>}
      {tasks.map((task) => {
        const done = task.doneAt !== null;
        const at = open.indexOf(task);
        if (editing === task.id) {
          return (
            <View key={task.id} style={styles.task}>
              <TaskForm
                button="Save"
                busy={busy}
                start={task}
                onCancel={() => setEditing(null)}
                onSave={async (title, subjectId) => {
                  const saved = await edit(task.id, { title, subjectId });
                  if (saved) setEditing(null);
                  return saved;
                }}
              />
            </View>
          );
        }
        return (
          <View key={task.id} style={styles.task}>
            <View style={styles.words}>
              <AppText variant="bodyLg" style={done && styles.done}>
                {task.title}
              </AppText>
              <SubjectName id={task.subjectId} done={done} />
            </View>
            <View style={styles.actions}>
              {!done && (
                <>
                  <Small label="Up" about={task.title} disabled={busy || at === 0} onPress={() => move(task.id, -1)} />
                  <Small
                    label="Down"
                    about={task.title}
                    disabled={busy || at === open.length - 1}
                    onPress={() => move(task.id, 1)}
                  />
                  <Small label="Edit" about={task.title} disabled={busy} onPress={() => setEditing(task.id)} />
                </>
              )}
              <Small
                label="Remove"
                about={task.title}
                disabled={busy}
                onPress={() => void edit(task.id, { removed: true })}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

function SubjectName({ id, done }: { id: string; done: boolean }) {
  const name = useFocusStore((state) => state.subjects.find((subject) => subject.id === id)?.name ?? 'Other');
  return (
    <AppText tone="secondary">
      {name}
      {done && ' · Done'}
    </AppText>
  );
}

function TaskForm({
  start,
  button,
  busy,
  onSave,
  onCancel,
}: {
  start?: SyncTask;
  button: string;
  busy: boolean;
  onSave: (title: string, subjectId: string) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const subjects = useFocusStore((state) => state.subjects);
  const [title, setTitle] = useState(start?.title ?? '');
  const [subjectId, setSubjectId] = useState(start?.subjectId ?? subjects[0]?.id ?? 'other');
  const compact = useCompact();
  const clean = cleanTaskTitle(title);

  const save = async () => {
    if (clean === null || busy) return;
    if ((await onSave(clean, subjectId)) && !start) setTitle('');
  };

  return (
    <View style={styles.form}>
      <NameField
        accessibilityLabel={start ? 'Change task' : 'New task'}
        autoCapitalize="sentences"
        placeholder="Add something to do"
        placeholderTextColor={colors.textSecondary}
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={() => void save()}
        maxLength={MAX_TASK_LENGTH}
      />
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
              compact && styles.subjectCompact,
              {
                backgroundColor: subjectColor(color),
                borderColor: id === subjectId ? colors.textPrimary : 'transparent',
              },
            ]}
          >
            <SubjectIcon icon={icon} size={compact ? 16 : 20} />
            <AppText style={styles.strong}>{name}</AppText>
          </Pressable>
        ))}
      </View>
      <View style={styles.actions}>
        <Button label={button} disabled={busy || clean === null} onPress={() => void save()} />
        {onCancel && <Button variant="secondary" label="Cancel" onPress={onCancel} />}
      </View>
    </View>
  );
}

function Small({
  label,
  about,
  disabled,
  onPress,
}: {
  label: string;
  about: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${about}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={compact ? 4 : 0}
      onPress={onPress}
      style={[styles.small, compact && styles.smallCompact, disabled && styles.off]}
    >
      <AppText style={styles.strong}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[4] },
  strong: { fontFamily: fonts.bodyStrong },
  card: {
    padding: space[5],
    gap: space[4],
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  cardCompact: { padding: space[4], gap: space[3], borderRadius: radius.lg },
  subjectCompact: { height: 40, paddingHorizontal: space[2], borderWidth: 2 },
  smallCompact: { height: 36, paddingHorizontal: space[3] },
  form: { gap: space[3] },
  subjects: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  subject: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    borderWidth: 2.5,
  },
  task: { paddingTop: space[4], gap: space[2], borderTopWidth: 1.5, borderColor: colors.borderSubtle },
  words: { gap: space[1] },
  done: { textDecorationLine: 'line-through' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  small: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  off: { opacity: 0.4 },
});
