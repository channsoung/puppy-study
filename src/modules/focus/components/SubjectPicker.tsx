import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useCompact } from '@/components/useLayout';
import { colors, fonts, radius, space } from '@/theme';

import { useFocusStore } from '../store';
import { SubjectIcon, subjectColor } from '../subjects';

export function SubjectPicker({ value, onChange }: { value: string; onChange: (subjectId: string) => void }) {
  const compact = useCompact();
  const subjects = useFocusStore((state) => state.subjects);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Subject" style={styles.wrap}>
      {subjects.map(({ id, name, icon, color }) => (
        <Pressable
          key={id}
          accessibilityRole="radio"
          accessibilityLabel={name}
          accessibilityState={{ checked: id === value }}
          onPress={() => onChange(id)}
          hitSlop={compact ? 2 : 0}
          style={[
            styles.subject,
            compact && styles.subjectCompact,
            {
              backgroundColor: subjectColor(color),
              borderColor: id === value ? colors.textPrimary : 'transparent',
            },
          ]}
        >
          <SubjectIcon icon={icon} size={compact ? 18 : 22} />
          <AppText style={styles.strong}>{name}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  strong: { fontFamily: fonts.bodyStrong },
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
