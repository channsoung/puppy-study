import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { MAX_SET_TITLE, type SetDraft } from '@/database/repositories/cards';
import { SubjectPicker } from '@/modules/focus/components/SubjectPicker';
import { useFocusStore } from '@/modules/focus/store';
import { colors, space } from '@/theme';

import { cleanSet } from '../store';

/** Makes a set, or changes the one in "start". */
export function SetForm({
  start,
  onSave,
  onCancel,
  onRemove,
}: {
  start?: SetDraft;
  /** Returns false when it was not saved. */
  onSave: (draft: SetDraft) => Promise<boolean>;
  onCancel?: () => void;
  onRemove?: () => void;
}) {
  const firstSubject = useFocusStore((state) => state.subjects[0]?.id ?? 'other');
  const [title, setTitle] = useState(start?.title ?? '');
  const [subjectId, setSubjectId] = useState(start?.subjectId ?? firstSubject);
  const [saving, setSaving] = useState(false);
  const blocked = saving || cleanSet({ title, subjectId }) === null;

  const save = async () => {
    if (blocked) return;
    setSaving(true);
    if ((await onSave({ title, subjectId })) && !start) setTitle('');
    setSaving(false);
  };

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        <NameField
          accessibilityLabel={start ? 'Name of the set' : 'New set'}
          autoCapitalize="sentences"
          placeholder="Name a new set"
          placeholderTextColor={colors.textSecondary}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={() => void save()}
          maxLength={MAX_SET_TITLE}
          style={styles.field}
        />
        {!start && <Button label="Make" disabled={blocked} onPress={() => void save()} />}
      </View>
      {(start || title !== '') && <SubjectPicker value={subjectId} onChange={setSubjectId} />}
      {start && (
        <View style={styles.buttons}>
          <Button label="Save" disabled={blocked} onPress={() => void save()} />
          {onCancel && <Button variant="secondary" label="Cancel" onPress={onCancel} />}
          {onRemove && <Button variant="secondary" label="Remove" disabled={saving} onPress={onRemove} />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  field: { flex: 1, minWidth: 0 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
