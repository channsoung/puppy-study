import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { CoinIcon } from '@/modules/rewards/components/icons';
import { LevelBar } from '@/modules/rewards/components/LevelBar';
import { useProgressStore } from '@/modules/rewards/store';
import { SettingsPanel } from '@/modules/settings/components/SettingsPanel';
import { colors, radius, smallControl, space } from '@/theme';

import { AppText } from './AppText';
import { useLayout } from './useLayout';

/** Coins, level, and settings, at the top right of every main screen. */
export function StatusBar() {
  const { content, compact, statusHeight } = useLayout();
  const size = { height: statusHeight };
  const coins = useProgressStore((state) => state.coins);
  const totalXp = useProgressStore((state) => state.totalXp);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.row, { top: content.top, right: content.right }, compact && { left: content.left }]}
      >
        <View
          accessible
          accessibilityLabel={`${coins} ${coins === 1 ? 'coin' : 'coins'}`}
          style={[styles.pill, styles.coins, size]}
        >
          <CoinIcon size={compact ? 22 : 28} />
          <AppText variant="bodyLg">{coins}</AppText>
        </View>
        <View style={[styles.pill, styles.level, size, compact && styles.levelCompact]}>
          <LevelBar totalXp={totalXp} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          hitSlop={compact ? smallControl.phoneSlop : 0}
          onPress={() => setShowSettings(true)}
          style={[styles.pill, styles.settings, size, { width: statusHeight }]}
        >
          <Svg width={compact ? 20 : 24} height={compact ? 20 : 24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 7 H11 M17 7 H20 M4 17 H7 M13 17 H20"
              stroke={colors.textPrimary}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Circle cx={14} cy={7} r={3} stroke={colors.textPrimary} strokeWidth={2} />
            <Circle cx={10} cy={17} r={3} stroke={colors.textPrimary} strokeWidth={2} />
          </Svg>
        </Pressable>
      </View>
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', flexDirection: 'row', gap: space[2] },
  pill: {
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  coins: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[3], paddingRight: space[4] },
  level: { width: 196, paddingHorizontal: space[5] },
  /** Coins and level on the left, and settings at the far right. */
  levelCompact: { width: 140, paddingHorizontal: space[3], marginRight: 'auto' },
  settings: { alignItems: 'center' },
});
