import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, fonts, radius, space } from '@/theme';

import { useFocusStore } from '../store';
import { SubjectIcon, subjectColor } from '../subjects';

interface SubjectChipsProps {
  chosen: readonly string[];
  onChange: (ids: string[]) => void;
}

/** Subjects where any number can be chosen. They keep their usual order, so chips never jump. */
export function SubjectChips({ chosen, onChange }: SubjectChipsProps) {
  const subjects = useFocusStore((state) => state.subjects);
  const inOrder = [...subjects].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <View style={styles.chips}>
      {inOrder.map(({ id, name, icon, color }) => {
        const on = chosen.includes(id);
        return (
          <Pressable
            key={id}
            accessibilityRole="checkbox"
            accessibilityLabel={name}
            accessibilityState={{ checked: on }}
            onPress={() => onChange(on ? chosen.filter((other) => other !== id) : [...chosen, id])}
            style={[
              styles.chip,
              { backgroundColor: subjectColor(color), borderColor: on ? colors.textPrimary : 'transparent' },
            ]}
          >
            <SubjectIcon icon={icon} size={24} />
            <AppText style={styles.name}>{on ? `${name} ✓` : name}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2.5,
  },
  name: { fontFamily: fonts.bodyStrong },
});
