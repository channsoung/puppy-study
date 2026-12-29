import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useCompact, useLayout } from '@/components/useLayout';
import { BackupSection } from '@/modules/backup/components/BackupSection';
import { askToNotify } from '@/modules/focus/notifications';
import { useProgressStore } from '@/modules/rewards/store';
import { useAppStore } from '@/modules/settings/store';
import { FamilyLists } from '@/modules/sync/components/FamilyLists';
import { OnlineSection } from '@/modules/sync/components/OnlineSection';
import { colors, fonts, radius, smallControl, space } from '@/theme';

import { RULE_CONTROLS, stepRule } from '../rules';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function ParentSettings({ onClose, onChangePin }: { onClose: () => void; onChangePin: () => void }) {
  const { portrait, compact, safe } = useLayout();
  const puppyName = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const { soundEnabled, notificationsEnabled } = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const { rules, days, subjects, saveRules } = useProgressStore();
  const [failed, setFailed] = useState(false);

  const step = async (control: (typeof RULE_CONTROLS)[number], direction: 1 | -1) => {
    const next = stepRule(useProgressStore.getState().rules, control, direction);
    if (next) setFailed(!(await saveRules(next)));
  };

  const setReminders = async (on: boolean) => {
    const saved = await updateSettings({ notificationsEnabled: on });
    setFailed(!saved);
    if (saved && on) await askToNotify();
  };

  const total = days.reduce((sum, { minutes }) => sum + minutes, 0);
  const activeDays = days.filter(({ minutes }) => minutes > 0).length;

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: safe.top + (compact ? space[4] : space[6]),
          paddingBottom: safe.bottom + space[8],
          paddingHorizontal: compact ? space[4] : portrait ? 28 : 40,
        },
      ]}
    >
      <View style={styles.header}>
        <AppText variant="h1">Parent Zone</AppText>
        <Button variant="secondary" label={`Back to ${puppyName}'s room`} onPress={onClose} />
      </View>
      {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}

      <FamilyLists />

      <View
        style={[
          styles.columns,
          compact && styles.columnsCompact,
          { flexDirection: portrait ? 'column-reverse' : 'row' },
        ]}
      >
        <View style={!portrait && styles.wide}>
          <AppText variant="h2" style={styles.heading}>
            Limits and rewards
          </AppText>
          {RULE_CONTROLS.map((control) => {
            const { key, label, help, unit } = control;
            return (
              <View key={key} style={[styles.row, compact && styles.rowCompact]}>
                <Label label={label} help={help} />
                <Step
                  sign="−"
                  label={`Lower ${label}`}
                  disabled={!stepRule(rules, control, -1)}
                  onPress={() => void step(control, -1)}
                />
                <AppText accessibilityLiveRegion="polite" style={[styles.value, compact && styles.valueCompact]}>
                  {rules[key]}
                  {unit}
                </AppText>
                <Step
                  sign="+"
                  label={`Raise ${label}`}
                  disabled={!stepRule(rules, control, 1)}
                  onPress={() => void step(control, 1)}
                />
              </View>
            );
          })}
          <View style={[styles.row, compact && styles.rowCompact]}>
            <Label label="Sound" help="A soft chime when a session ends." />
            <Switch
              accessibilityLabel="Sound"
              value={soundEnabled}
              onValueChange={(on) => void updateSettings({ soundEnabled: on }).then((saved) => setFailed(!saved))}
              trackColor={{ true: colors.success, false: colors.disabled }}
            />
          </View>
          <View style={[styles.row, compact && styles.rowCompact]}>
            <Label
              label="Time's up message"
              help="Shown when a session ends while the app is closed. The device's Settings must allow it too."
            />
            <Switch
              accessibilityLabel="Time's up message"
              value={notificationsEnabled}
              onValueChange={(on) => void setReminders(on)}
              trackColor={{ true: colors.success, false: colors.disabled }}
            />
          </View>
        </View>

        <View style={[styles.side, !portrait && styles.narrow]}>
          <View style={[styles.summary, compact && styles.summaryCompact]}>
            <AppText variant="h2">Last 7 days</AppText>
            <AppText variant="display">{plural(total, 'minute')}</AppText>
            <AppText variant="bodyLg">
              {activeDays === 0 ? 'No study time yet.' : `Studied on ${plural(activeDays, 'day')}.`}
            </AppText>
            {subjects.map(({ id, name, minutes }) => (
              <View key={id} style={styles.subject}>
                <AppText>{name}</AppText>
                <AppText style={styles.strong}>{minutes} min</AppText>
              </View>
            ))}
          </View>
          <OnlineSection />
          <BackupSection />
          <View style={styles.pin}>
            <AppText variant="h2">PIN</AppText>
            <Button variant="secondary" label="Change PIN" onPress={onChangePin} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Label({ label, help }: { label: string; help: string }) {
  return (
    <View style={styles.label}>
      <AppText variant="bodyLg">{label}</AppText>
      <AppText variant="caption" tone="secondary">
        {help}
      </AppText>
    </View>
  );
}

function Step({
  sign,
  label,
  disabled,
  onPress,
}: {
  sign: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const compact = useCompact();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={compact ? smallControl.phoneSlop : 0}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        compact && styles.stepCompact,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText style={styles.sign}>{sign}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strong: { fontFamily: fonts.bodyStrong },
  content: { gap: space[6] },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  columns: { gap: space[10] },
  wide: { flex: 1.3 },
  narrow: { flex: 1 },
  side: { gap: space[8] },
  heading: { paddingBottom: space[3] },
  row: {
    minHeight: 84,
    paddingVertical: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    borderTopWidth: 1.5,
    borderColor: colors.borderSubtle,
  },
  rowCompact: { minHeight: 64, gap: space[1] },
  columnsCompact: { gap: space[6] },
  valueCompact: { width: 66, fontSize: 16, lineHeight: 22 },
  label: { flex: 1 },
  value: { width: 84, textAlign: 'center', fontFamily: fonts.heading, fontSize: 19, lineHeight: 26 },
  step: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  stepCompact: { width: 40, height: 40 },
  sign: { fontFamily: fonts.bodyStrong, fontSize: 24, lineHeight: 30 },
  pressed: { backgroundColor: colors.selected },
  disabled: { opacity: 0.4 },
  summary: { gap: space[3], padding: space[6], borderRadius: radius.xl, backgroundColor: '#E4EDF1' },
  summaryCompact: { gap: space[2], padding: space[4], borderRadius: radius.lg },
  subject: { flexDirection: 'row', justifyContent: 'space-between' },
  pin: { gap: space[3], alignItems: 'flex-start' },
});
