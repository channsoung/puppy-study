import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { useLayout } from '@/components/useLayout';
import { colors, fonts, radius, space } from '@/theme';

const ITEMS = [
  { href: '/home', label: 'Home', icon: 'M4 11 L12 4 L20 11 V20 H14.5 V14 H9.5 V20 H4 Z' },
  { href: '/focus', label: 'Focus', icon: 'M12 4 a8 8 0 1 0 0.01 0 M12 8 V12 L15 14' },
  { href: '/progress', label: 'Progress', icon: 'M5 20 V13 M12 20 V5 M19 20 V9' },
  {
    href: '/activities',
    label: 'Activities',
    icon: 'M10 6 H20 M10 12 H20 M10 18 H20 M3.5 6 l1.5 1.5 2 -3 M3.5 12 l1.5 1.5 2 -3 M3.5 18 l1.5 1.5 2 -3',
  },
  {
    href: '/collection',
    label: 'Collection',
    icon: 'M4 11 H20 V20 H4 Z M3 7 H21 V11 H3 Z M12 7 V20 M12 7 C7 7 6.5 3 9.5 3 C12 3 12 7 12 7 C12 7 12 3 14.5 3 C17.5 3 17 7 12 7',
  },
] as const;

export function MainNav() {
  const { portrait, compact, nav, safe } = useLayout();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.nav,
        compact && styles.compact,
        portrait
          ? {
              flexDirection: 'row',
              height: nav.height,
              left: nav.margin,
              right: nav.margin,
              bottom: Math.max(safe.bottom, nav.margin),
            }
          : {
              width: nav.width,
              left: safe.left + nav.margin,
              top: safe.top + nav.margin,
              bottom: Math.max(safe.bottom, nav.margin),
            },
      ]}
    >
      {!portrait && (
        <View style={styles.brand}>
          <Logo size={44} />
          <AppText style={styles.brandName}>Puppy{'\n'}Study</AppText>
        </View>
      )}
      {ITEMS.map(({ href, label, icon }) => {
        const selected = pathname === href || (href === '/activities' && pathname.startsWith('/flashcards'));
        return (
          <Pressable
            key={href}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => router.navigate(href)}
            style={[styles.item, compact && styles.itemCompact, selected && styles.selected]}
          >
            <Svg width={compact ? 22 : 26} height={compact ? 22 : 26} viewBox="0 0 24 24" fill="none">
              <Path d={icon} stroke={colors.textPrimary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <AppText
              numberOfLines={1}
              maxFontSizeMultiplier={compact ? 1 : undefined}
              style={[compact && styles.labelCompact, selected && styles.selectedLabel]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: space[2],
    gap: space[2],
    position: 'absolute',
  },
  compact: { padding: space[1], gap: 2 },
  /** iPhone only. There is no room for larger words, and each has a picture. */
  labelCompact: { fontSize: 11, lineHeight: 14 },
  brand: { alignItems: 'center', gap: space[1], paddingTop: space[2], paddingBottom: space[3] },
  brandName: { fontFamily: fonts.headingHeavy, fontSize: 17, lineHeight: 19, textAlign: 'center' },
  item: {
    flex: 1,
    minHeight: 56,
    maxHeight: 104,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
  },
  itemCompact: { minHeight: 48, gap: 2 },
  selected: { backgroundColor: colors.selected },
  selectedLabel: { fontFamily: fonts.bodyStrong },
});
