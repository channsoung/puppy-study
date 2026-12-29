import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { colors, radius, space } from '@/theme';

import { checkCode, checkPin, createPin, formatCode, hasPin, type CheckResult } from '../pin';
import { PinPad } from './PinPad';

type Step =
  | { name: 'loading' | 'enter' | 'recover' | 'create' | 'broken' }
  | { name: 'confirm'; pin: string }
  | { name: 'code'; code: string };

interface ParentGateProps {
  /** Skips the check, for a parent who is already inside and wants a new PIN. */
  changing: boolean;
  onOpen: () => void;
  onCancel: () => void;
}

/** Creates the PIN the first time, and asks for it after that. */
export function ParentGate({ changing, onOpen, onCancel }: ParentGateProps) {
  const [step, setStep] = useState<Step>({ name: changing ? 'create' : 'loading' });
  const [problem, setProblem] = useState('');
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (step.name !== 'loading') return;
    hasPin().then(
      (exists) => setStep({ name: exists ? 'enter' : 'create' }),
      (error: unknown) => {
        console.error('Could not read the PIN', error);
        setStep({ name: 'broken' });
      },
    );
  }, [step.name]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const go = (next: Step, message = '') => {
    setProblem(message);
    setStep(next);
  };

  /** Runs a check and explains a wrong answer. */
  const attempt = async (check: Promise<CheckResult>, wrong: string, onRight: () => void) => {
    try {
      const result = await check;
      if (result.ok) return onRight();
      setWait(result.waitSeconds);
      setProblem(wrong);
    } catch (error) {
      console.error('Could not check the PIN', error);
      go({ name: 'broken' });
    }
  };

  const save = async (pin: string) => {
    try {
      go({ name: 'code', code: await createPin(pin) });
    } catch (error) {
      console.error('Could not save the PIN', error);
      go({ name: 'broken' });
    }
  };

  const waitLine = `Too many tries. Wait ${wait} ${wait === 1 ? 'second' : 'seconds'}.`;

  const content = () => {
    switch (step.name) {
      case 'loading':
        return null;
      case 'broken':
        return (
          <>
            <AppText variant="bodyLg" style={styles.center}>
              The PIN could not be read or saved on this device. No study data was changed.
            </AppText>
            <Button label="Try again" onPress={() => go({ name: 'loading' })} />
            <Button variant="secondary" label="Go back" onPress={onCancel} />
          </>
        );
      case 'create':
        return (
          <PinPad
            key="create"
            line={problem || 'Grown-ups: choose a 4-digit PIN.'}
            onEnter={(pin) => go({ name: 'confirm', pin })}
            onCancel={onCancel}
          />
        );
      case 'confirm':
        return (
          <PinPad
            key="confirm"
            line="Enter it once more."
            onEnter={(pin) =>
              pin === step.pin ? save(pin) : go({ name: 'create' }, "Those didn't match. Choose a 4-digit PIN.")
            }
            onCancel={onCancel}
          />
        );
      case 'code':
        return (
          <>
            <AppText variant="bodyLg" style={styles.center}>
              Your PIN is saved. Keep this recovery code somewhere outside the app. It is the only way to reset a
              forgotten PIN, and it won&apos;t be shown again.
            </AppText>
            <View style={styles.code}>
              <AppText selectable variant="display" accessibilityLabel={step.code.split('').join(' ')}>
                {formatCode(step.code)}
              </AppText>
            </View>
            <Button label="I've saved it" onPress={onOpen} />
          </>
        );
      case 'enter':
        return (
          <>
            <PinPad
              key="enter"
              line={wait > 0 ? waitLine : problem || 'Enter your 4-digit PIN.'}
              disabled={wait > 0}
              onEnter={(pin) => attempt(checkPin(pin), "That PIN didn't match. Try again.", onOpen)}
              onCancel={onCancel}
            />
            <Button variant="secondary" label="Forgot PIN" onPress={() => go({ name: 'recover' })} />
          </>
        );
      case 'recover':
        return (
          <>
            <AppText variant="bodyLg" style={styles.center}>
              {wait > 0 ? waitLine : problem || 'Enter the recovery code you saved. Study data stays as it is.'}
            </AppText>
            <NameField
              accessibilityLabel="Recovery code"
              autoCapitalize="characters"
              placeholder="ABCD-EFGH"
              placeholderTextColor={colors.textSecondary}
              value={code}
              onChangeText={setCode}
              maxLength={12}
              style={styles.codeField}
            />
            <Button
              label="Choose a new PIN"
              disabled={wait > 0 || code.trim() === ''}
              onPress={() =>
                void attempt(checkCode(code), "That code didn't match. Try again.", () => go({ name: 'create' }))
              }
            />
            <Button variant="secondary" label="Go back" onPress={() => go({ name: 'enter' })} />
          </>
        );
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppText variant="h1">Parent Zone</AppText>
        {content()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[5],
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: space[6],
  },
  center: { textAlign: 'center' },
  code: {
    paddingHorizontal: space[8],
    paddingVertical: space[4],
    borderRadius: radius.xl,
    backgroundColor: colors.reward,
  },
  codeField: { width: 280, textAlign: 'center' },
});
