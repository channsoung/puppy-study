import { useState, type ReactNode } from 'react';
import { Modal, Share, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { getDatabase } from '@/database/client';
import type { Backup } from '@/modules/backup/backup';
import { ConfirmRestore } from '@/modules/backup/components/BackupSection';
import { useFocusStore } from '@/modules/focus/store';
import { colors, radius, space } from '@/theme';

import { getBackupDays, getChildId, getOnlineBackup, type BackupDay } from '../childSync';
import { isAvailable } from '../config';
import { formatFamilyCode } from '../crypto';
import { getChildName, getChildren, type ChildCard } from '../family';
import { explain, PROBLEMS } from '../problems';
import { api, useSyncStore } from '../store';

const showDay = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

/** Everything about the online family: turning it on, joining it, and leaving it. */
export function OnlineSection() {
  const state = useSyncStore();
  const { step } = state;
  const studying = useFocusStore(({ session }) => session?.status === 'running' || session?.status === 'paused');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<'sign-in' | 'code' | 'who' | 'backups' | null>(null);
  const [asking, setAsking] = useState<'start-over' | 'delete' | 'turn-off' | null>(null);
  const [children, setChildren] = useState<ChildCard[]>([]);
  const [days, setDays] = useState<BackupDay[]>([]);
  const [chosen, setChosen] = useState<Backup | null>(null);

  if (!isAvailable || step === 'loading') return null;

  const run = async (action: () => Promise<string | void>) => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      setMessage((await action()) ?? '');
    } catch (error) {
      console.warn('Online family', error);
      setMessage(explain(error));
    } finally {
      setBusy(false);
    }
  };

  const chooseBackup = async (childId: string, day: string | undefined) => {
    if (day === undefined) return 'There is no online backup for this child yet.';
    const result = await getOnlineBackup(api, state.code ?? '', childId, day);
    if (result.ok) return setChosen(result.backup);
    return result.reason === 'newer'
      ? 'This backup is from a newer version of Puppy Study. Update the app first.'
      : 'This backup is damaged. Please choose an earlier day.';
  };

  /** A child who is already online may be moving to this device. */
  const chooseChild = async () => {
    const here = await getChildId(await getDatabase());
    const online = await getChildren(api, state.code ?? '');
    if (online.length === 0 || online.some(({ id }) => id === here)) return state.setRole('child');
    setChildren(online);
    setOpen('who');
  };

  const content = (): ReactNode => {
    if (step === 'off' || open === 'sign-in' || state.problem === 'signed-out') {
      if (step === 'off' && open !== 'sign-in') {
        return (
          <>
            <AppText tone="secondary">
              Keeps a daily backup online, and lets a parent look after the to-do list from another device. Everything
              is encrypted first, so only your family can read it.
            </AppText>
            <Button label="Turn on" onPress={() => setOpen('sign-in')} />
          </>
        );
      }
      return (
        <SignIn
          busy={busy}
          onSignIn={(email, password) =>
            void run(async () => {
              await state.signIn(email, password);
              setOpen(null);
              await state.sync();
            })
          }
          onCancel={step === 'off' ? () => setOpen(null) : undefined}
        />
      );
    }

    if (step === 'code-new') {
      return (
        <>
          <AppText variant="bodyLg">This is your family code. Keep it somewhere safe outside the app.</AppText>
          <FamilyCode code={state.code ?? ''} />
          <AppText tone="secondary">
            You need it once on each other device. If you lose it and every device, nobody can open the online copy, not
            even us.
          </AppText>
          <Button label="I've saved it" onPress={() => void run(state.codeSaved)} />
        </>
      );
    }

    if (step === 'code-enter') {
      return (
        <EnterCode
          busy={busy}
          onEnter={(text) =>
            void run(async () => {
              if (!(await state.enterCode(text))) return "That isn't your family code. Check it and try again.";
            })
          }
          onLost={() => setAsking('start-over')}
        />
      );
    }

    if (step === 'role' && open === 'who') {
      return (
        <>
          <AppText variant="bodyLg">Who studies on this device?</AppText>
          {children.map((child) => (
            <Button
              key={child.id}
              variant="secondary"
              label={getChildName(child)}
              disabled={busy || studying}
              onPress={() => void run(async () => chooseBackup(child.id, (await getBackupDays(api, child.id))[0]?.day))}
            />
          ))}
          <Button
            variant="secondary"
            label="Another child"
            disabled={busy}
            onPress={() =>
              void run(async () => {
                await state.setRole('child');
                setOpen(null);
              })
            }
          />
          <AppText tone="secondary">
            Choosing a child brings their latest progress here. &quot;Another child&quot; keeps what is on this device.
          </AppText>
        </>
      );
    }

    if (step === 'role') {
      return (
        <>
          <AppText variant="bodyLg">Who uses this device?</AppText>
          <Button label="A child studies here" disabled={busy} onPress={() => void run(chooseChild)} />
          <Button
            variant="secondary"
            label="Only a parent"
            disabled={busy}
            onPress={() => void run(() => state.setRole('parent'))}
          />
          <AppText tone="secondary">
            A parent&apos;s device shows every child&apos;s list. Its own room stays private.
          </AppText>
        </>
      );
    }

    return (
      <>
        <AppText>
          {state.role === 'child'
            ? 'This device keeps a backup and the to-do list online.'
            : 'This is a parent device.'}{' '}
          {state.email && `Signed in as ${state.email}.`}
        </AppText>
        <AppText accessibilityLiveRegion="polite" tone="secondary">
          {state.syncing
            ? 'Syncing...'
            : state.problem
              ? PROBLEMS[state.problem]
              : state.syncedAt
                ? `Last synced ${new Date(state.syncedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}.`
                : 'Not synced yet.'}
        </AppText>
        <View style={styles.buttons}>
          <Button label="Sync now" disabled={busy || state.syncing} onPress={() => void run(state.sync)} />
          <Button
            variant="secondary"
            label={open === 'code' ? 'Hide family code' : 'Show family code'}
            onPress={() => setOpen(open === 'code' ? null : 'code')}
          />
          {state.role === 'child' && (
            <Button
              variant="secondary"
              label="Earlier backups"
              disabled={busy}
              onPress={() =>
                void run(async () => {
                  if (open === 'backups') return setOpen(null);
                  setDays(await getBackupDays(api, await getChildId(await getDatabase())));
                  setOpen('backups');
                })
              }
            />
          )}
        </View>
        {open === 'code' && <FamilyCode code={state.code ?? ''} />}
        {open === 'backups' &&
          days.map(({ day }) => (
            <Button
              key={day}
              variant="secondary"
              label={showDay(day)}
              disabled={busy || studying}
              onPress={() => void run(async () => chooseBackup(await getChildId(await getDatabase()), day))}
            />
          ))}
        {open === 'backups' && days.length === 0 && <AppText>There are no online backups yet.</AppText>}
        <View style={styles.buttons}>
          <Button variant="secondary" label="Turn off here" onPress={() => setAsking('turn-off')} />
          <Button variant="secondary" label="Delete online data" onPress={() => setAsking('delete')} />
        </View>
      </>
    );
  };

  const ask = asking && QUESTIONS[asking];
  return (
    <View style={styles.section}>
      <AppText variant="h2">Online family</AppText>
      {content()}
      {studying && (open === 'who' || open === 'backups') && (
        <AppText>Finish the study session before restoring.</AppText>
      )}
      {message !== '' && <AppText accessibilityLiveRegion="polite">{message}</AppText>}
      {chosen && (
        <ConfirmRestore
          backup={chosen}
          onCancel={() => setChosen(null)}
          onRestore={() => {
            setChosen(null);
            void run(async () => {
              await state.continueAs(chosen);
              setOpen(null);
              return 'The backup is restored.';
            });
          }}
        />
      )}
      {ask && (
        <Modal
          transparent
          animationType="fade"
          onRequestClose={() => setAsking(null)}
          supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
        >
          <View style={styles.backdrop}>
            <View accessibilityViewIsModal style={styles.panel}>
              <AppText variant="h1">{ask.title}</AppText>
              <AppText variant="bodyLg">{ask.text}</AppText>
              <Button label={ask.no} onPress={() => setAsking(null)} />
              <Button
                variant="secondary"
                label={ask.yes}
                onPress={() => {
                  setAsking(null);
                  setOpen(null);
                  void run(
                    asking === 'delete' ? state.deleteOnline : asking === 'turn-off' ? state.turnOff : state.startOver,
                  );
                }}
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const QUESTIONS = {
  'start-over': {
    title: 'Start over with a new code?',
    text: "This permanently deletes every online backup and shared list, for every child. What is on your children's devices stays, and can be sent again.",
    no: 'Keep looking for the code',
    yes: 'Delete and start over',
  },
  delete: {
    title: 'Delete everything online?',
    text: 'This permanently deletes every online backup and shared list, for every child. What is on each device stays.',
    no: 'Keep it',
    yes: 'Delete online data',
  },
  'turn-off': {
    title: 'Turn off on this device?',
    text: 'This device stops syncing. What is online stays. To turn it on again, you need the password and the family code.',
    no: 'Keep it on',
    yes: 'Turn off here',
  },
};

function FamilyCode({ code }: { code: string }) {
  const shown = formatFamilyCode(code);
  return (
    <>
      <View style={styles.code}>
        <AppText selectable variant="h2" style={styles.center} accessibilityLabel={code.split('').join(' ')}>
          {shown}
        </AppText>
      </View>
      <Button
        variant="secondary"
        label="Share or save the code"
        onPress={() => {
          Share.share({ message: shown }).catch((error: unknown) => console.warn('Could not share the code', error));
        }}
      />
    </>
  );
}

function SignIn({
  busy,
  onSignIn,
  onCancel,
}: {
  busy: boolean;
  onSignIn: (email: string, password: string) => void;
  onCancel?: () => void;
}) {
  const email = useSyncStore((state) => state.email);
  const [address, setAddress] = useState(email);
  const [password, setPassword] = useState('');
  return (
    <>
      <AppText>Sign in with the parent account. Both parents use the same one.</AppText>
      <NameField
        accessibilityLabel="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        textContentType="username"
        autoComplete="email"
        placeholder="Email"
        placeholderTextColor={colors.textSecondary}
        value={address}
        onChangeText={setAddress}
        maxLength={200}
      />
      <NameField
        accessibilityLabel="Password"
        autoCapitalize="none"
        secureTextEntry
        textContentType="password"
        autoComplete="current-password"
        placeholder="Password"
        placeholderTextColor={colors.textSecondary}
        value={password}
        onChangeText={setPassword}
        maxLength={200}
      />
      <View style={styles.buttons}>
        <Button
          label="Sign in"
          disabled={busy || address.trim() === '' || password === ''}
          onPress={() => onSignIn(address, password)}
        />
        {onCancel && <Button variant="secondary" label="Cancel" onPress={onCancel} />}
      </View>
    </>
  );
}

function EnterCode({ busy, onEnter, onLost }: { busy: boolean; onEnter: (text: string) => void; onLost: () => void }) {
  const [text, setText] = useState('');
  return (
    <>
      <AppText variant="bodyLg">Enter your family code</AppText>
      <AppText tone="secondary">
        On the first device, open Parent Zone and choose &quot;Show family code&quot;. You can share it and paste it
        here.
      </AppText>
      <NameField
        accessibilityLabel="Family code"
        autoCapitalize="characters"
        placeholder="ABCD-EFGH-..."
        placeholderTextColor={colors.textSecondary}
        value={text}
        onChangeText={setText}
        maxLength={60}
      />
      <View style={styles.buttons}>
        <Button label="Continue" disabled={busy || text.trim() === ''} onPress={() => onEnter(text)} />
        <Button variant="secondary" label="I lost it" disabled={busy} onPress={onLost} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  center: { textAlign: 'center' },
  code: { padding: space[4], borderRadius: radius.xl, backgroundColor: colors.reward },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(81, 65, 55, 0.45)' },
  panel: {
    width: '90%',
    maxWidth: 520,
    padding: space[8],
    gap: space[4],
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceElevated,
  },
});
