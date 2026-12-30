import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { space } from '@/theme';

const TABS = [
  { href: '/activities', label: 'To do' },
  { href: '/flashcards', label: 'Flashcards' },
] as const;

export function ActivityTabs({ current }: { current: (typeof TABS)[number]['href'] }) {
  const router = useRouter();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Activity" style={styles.row}>
      {TABS.map(({ href, label }) => (
        <Chip key={href} role="radio" label={label} on={href === current} onPress={() => router.navigate(href)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: space[2] } });
