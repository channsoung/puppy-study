import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';

import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { useCompact } from '@/components/useLayout';
import { MAX_CARD_TEXT, type CardText } from '@/database/repositories/cards';
import { colors, space } from '@/theme';

import { cleanCard } from '../store';

/** Adds a card, or changes the one in "start". */
export function CardForm({
  start,
  onSave,
  onCancel,
  onRemove,
}: {
  start?: CardText;
  /** Returns false when it was not saved. */
  onSave: (text: CardText) => Promise<boolean>;
  onCancel?: () => void;
  onRemove?: () => void;
}) {
  const compact = useCompact();
  const [front, setFront] = useState(start?.front ?? '');
  const [back, setBack] = useState(start?.back ?? '');
  const [saving, setSaving] = useState(false);
  const frontField = useRef<ComponentRef<typeof TextInput>>(null);
  const backField = useRef<ComponentRef<typeof TextInput>>(null);
  const blocked = saving || cleanCard({ front, back }) === null;

  const save = async () => {
    if (blocked) return;
    setSaving(true);
    if ((await onSave({ front, back })) && !start) {
      setFront('');
      setBack('');
      // Ready for the next card.
      frontField.current?.focus();
    }
    setSaving(false);
  };
  const field = {
    autoCapitalize: 'none',
    placeholderTextColor: colors.textSecondary,
    maxLength: MAX_CARD_TEXT,
    submitBehavior: 'submit',
    style: compact ? styles.fieldCompact : styles.field,
  } as const;

  return (
    <View style={styles.form}>
      <View style={compact ? styles.fieldsCompact : styles.fields}>
        <NameField
          {...field}
          ref={frontField}
          accessibilityLabel="Front of the card"
          placeholder="Front, like 7 × 8"
          returnKeyType="next"
          value={front}
          onChangeText={setFront}
          onSubmitEditing={() => backField.current?.focus()}
        />
        <NameField
          {...field}
          ref={backField}
          accessibilityLabel="Back of the card"
          placeholder="Back, like 56"
          value={back}
          onChangeText={setBack}
          onSubmitEditing={() => void save()}
        />
      </View>
      <View style={styles.buttons}>
        <Button label={start ? 'Save' : 'Add card'} disabled={blocked} onPress={() => void save()} />
        {onCancel && <Button variant="secondary" label="Cancel" onPress={onCancel} />}
        {onRemove && <Button variant="secondary" label="Remove" disabled={saving} onPress={onRemove} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space[3] },
  fields: { flexDirection: 'row', gap: space[3] },
  fieldsCompact: { gap: space[2] },
  field: { flex: 1, minWidth: 0 },
  fieldCompact: { width: '100%' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
