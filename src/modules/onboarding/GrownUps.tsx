import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { hasPin } from '@/modules/parent/pin';
import { RULE_CONTROLS, stepRule } from '@/modules/parent/rules';
import { useProgressStore } from '@/modules/rewards/store';
import { fonts, space } from '@/theme';

const GOAL = RULE_CONTROLS.find(({ key }) => key === 'dailyGoalMinutes');

/** Once there is a PIN, everything else is in Parent Zone, behind it. */
export function GrownUps({ onSetPin }: { onSetPin: () => void }) {
  const { rules, saveRules } = useProgressStore();
  const [pin, setPin] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    hasPin().then(setPin, (error: unknown) => console.error('Could not read the PIN', error));
  }, []);

  const change = async (direction: 1 | -1) => {
    const next = GOAL && stepRule(rules, GOAL, direction);
    if (next) setFailed(!(await saveRules(next)));
  };

  if (pin === null) return null;
  if (pin)
    return (
      <AppText variant="bodyLg">Your PIN is ready. Limits and rewards are in Settings, under Parent Zone.</AppText>
    );
  return (
    <>
      <AppText variant="bodyLg">A PIN protects study limits, rewards, and backups. You can also do this later.</AppText>
      <View style={styles.pin}>
        <Button variant="secondary" label="Set a PIN" onPress={onSetPin} />
      </View>
      <AppText variant="h2">Daily goal</AppText>
      <View style={styles.goal}>
        <Button
          variant="secondary"
          label="Less"
          disabled={!GOAL || !stepRule(rules, GOAL, -1)}
          onPress={() => void change(-1)}
        />
        <AppText accessibilityLiveRegion="polite" style={styles.minutes}>
          {rules.dailyGoalMinutes} min
        </AppText>
        <Button
          variant="secondary"
          label="More"
          disabled={!GOAL || !stepRule(rules, GOAL, 1)}
          onPress={() => void change(1)}
        />
      </View>
      {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}
    </>
  );
}

const styles = StyleSheet.create({
  pin: { alignSelf: 'flex-start' },
  goal: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  minutes: { minWidth: 80, textAlign: 'center', fontFamily: fonts.heading, fontSize: 22, lineHeight: 28 },
});
