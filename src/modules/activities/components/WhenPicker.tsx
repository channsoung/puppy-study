import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, fonts, radius, space } from '@/theme';

import { addDays, ANY_TIME, describeDay, EVERY_DAY, WEEKDAYS, type When } from '../when';

const NEXT_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** Any time, one day in the coming week, or the same weekdays every week. */
export function WhenPicker({ value, today, onChange }: { value: When; today: string; onChange: (when: When) => void }) {
  const repeats = value.repeatDays > 0;
  const oneDay = !repeats && value.dueOn !== null;
  const days = NEXT_DAYS.map((count) => addDays(today, count));
  // A day further away, chosen earlier, stays visible.
  if (value.dueOn !== null && value.dueOn > today && !days.includes(value.dueOn)) days.push(value.dueOn);

  return (
    <View style={styles.root}>
      <View accessibilityRole="radiogroup" accessibilityLabel="When" style={styles.row}>
        <Chip role="radio" label="Any time" on={!repeats && !oneDay} onPress={() => onChange(ANY_TIME)} />
        <Chip
          role="radio"
          label="One day"
          on={oneDay}
          onPress={() => !oneDay && onChange({ dueOn: today, repeatDays: 0 })}
        />
        <Chip
          role="radio"
          label="Repeats"
          on={repeats}
          onPress={() => !repeats && onChange({ dueOn: null, repeatDays: EVERY_DAY })}
        />
      </View>
      {oneDay && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Day" style={styles.row}>
          {days.map((day) => {
            const name = describeDay(day, today);
            const short = (WEEKDAYS as readonly string[]).includes(name) ? name.slice(0, 3) : name;
            return (
              <Chip
                key={day}
                role="radio"
                label={short}
                spoken={name}
                on={day === value.dueOn || (day === today && (value.dueOn ?? '') < today)}
                onPress={() => onChange({ dueOn: day, repeatDays: 0 })}
              />
            );
          })}
        </View>
      )}
      {repeats && (
        <View accessibilityLabel="Days it repeats" style={styles.row}>
          {WEEKDAYS.map((name, index) => {
            const next = value.repeatDays ^ (1 << index);
            return (
              <Chip
                key={name}
                role="checkbox"
                label={name.slice(0, 3)}
                spoken={name}
                on={(value.repeatDays & (1 << index)) !== 0}
                // The last day stays on. "Any time" is how to stop repeating.
                onPress={() => next !== 0 && onChange({ dueOn: null, repeatDays: next })}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

function Chip({
  role,
  label,
  spoken = label,
  on,
  onPress,
}: {
  role: 'radio' | 'checkbox';
  label: string;
  spoken?: string;
  on: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={spoken}
      accessibilityState={{ checked: on }}
      hitSlop={compact ? { top: 3, bottom: 3 } : 0}
      onPress={onPress}
      style={[styles.chip, compact && styles.compact, on && styles.on]}
    >
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[2] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: {
    height: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  compact: { height: 38, paddingHorizontal: space[3] },
  on: { borderColor: colors.textPrimary, backgroundColor: colors.selected },
  label: { fontFamily: fonts.bodyStrong },
});
