import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { useCompact } from '@/components/useLayout';
import { MAX_TASK_LENGTH, type TaskDraft } from '@/database/repositories/tasks';
import { SubjectIcon, subjectColor } from '@/modules/focus/subjects';
import { useFocusStore } from '@/modules/focus/store';
import { colors, fonts, radius, space } from '@/theme';

import { cleanTaskTitle } from '../store';
import { ANY_TIME, type When } from '../when';
import { WhenPicker } from './WhenPicker';

/** Adds a task, or changes the one in "start". Used by the child and in Parent Zone. */
export function TaskForm({
  start,
  placeholder,
  today,
  busy = false,
  onSave,
  onCancel,
  onRemove,
}: {
  start?: TaskDraft;
  placeholder: string;
  today: string;
  busy?: boolean;
  /** Returns false when it was not saved. */
  onSave: (draft: TaskDraft) => Promise<boolean>;
  onCancel?: () => void;
  onRemove?: () => void;
}) {
  const compact = useCompact();
  const subjects = useFocusStore((state) => state.subjects);
  const [title, setTitle] = useState(start?.title ?? '');
  const [subjectId, setSubjectId] = useState(start?.subjectId ?? subjects[0]?.id ?? 'other');
  const [when, setWhen] = useState<When>(start ? { dueOn: start.dueOn, repeatDays: start.repeatDays } : ANY_TIME);
  const [saving, setSaving] = useState(false);
  const blocked = busy || saving || cleanTaskTitle(title) === null;

  const save = async () => {
    if (blocked) return;
    setSaving(true);
    if ((await onSave({ title: cleanTaskTitle(title) ?? title, subjectId, ...when })) && !start) {
      setTitle('');
      setWhen(ANY_TIME);
    }
    setSaving(false);
  };

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        <NameField
          accessibilityLabel={start ? 'Change task' : 'New task'}
          autoCapitalize="sentences"
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={() => void save()}
          maxLength={MAX_TASK_LENGTH}
          style={styles.field}
        />
        {!start && <Button label="Add" disabled={blocked} onPress={() => void save()} />}
      </View>
      {/* The choices appear once there is something to choose them for. */}
      {(start || title !== '') && (
        <>
          <View accessibilityRole="radiogroup" accessibilityLabel="Subject" style={styles.wrap}>
            {subjects.map(({ id, name, icon, color }) => (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityLabel={name}
                accessibilityState={{ checked: id === subjectId }}
                onPress={() => setSubjectId(id)}
                hitSlop={compact ? 2 : 0}
                style={[
                  styles.subject,
                  compact && styles.subjectCompact,
                  {
                    backgroundColor: subjectColor(color),
                    borderColor: id === subjectId ? colors.textPrimary : 'transparent',
                  },
                ]}
              >
                <SubjectIcon icon={icon} size={compact ? 18 : 22} />
                <AppText style={styles.strong}>{name}</AppText>
              </Pressable>
            ))}
          </View>
          <WhenPicker value={when} today={today} onChange={setWhen} />
        </>
      )}
      {start && (
        <View style={styles.wrap}>
          <Button label="Save" disabled={blocked} onPress={() => void save()} />
          {onCancel && <Button variant="secondary" label="Cancel" onPress={onCancel} />}
          {onRemove && <Button variant="secondary" label="Remove" disabled={busy || saving} onPress={onRemove} />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  field: { flex: 1, minWidth: 0 },
  strong: { fontFamily: fonts.bodyStrong },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  subject: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2.5,
  },
  subjectCompact: { height: 40, gap: space[1], paddingHorizontal: space[3], borderWidth: 2 },
});
