import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NameField } from '@/components/NameField';
import { cleanPuppyName, MAX_NAME_LENGTH } from '@/modules/companion/name';
import { IntroLayout } from '@/modules/onboarding/IntroLayout';
import { useAppStore } from '@/modules/settings/store';
import { fonts, radius } from '@/theme';

export default function PuppyNameScreen() {
  const router = useRouter();
  const savedName = useAppStore((state) => state.profile?.puppyName ?? 'Coco');
  const renamePuppy = useAppStore((state) => state.renamePuppy);
  const [draft, setDraft] = useState(savedName);
  const [failed, setFailed] = useState(false);
  const name = cleanPuppyName(draft);

  const next = async () => {
    if (name === null) return;
    if (await renamePuppy(name)) router.replace('/onboarding/first-room');
    else setFailed(true);
  };

  return (
    <IntroLayout activity="curious">
      <AppText variant="display" style={styles.title}>
        What should we call your puppy?
      </AppText>
      <NameField
        accessibilityLabel="Puppy's name"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => void next()}
        maxLength={MAX_NAME_LENGTH}
        selectTextOnFocus
        style={styles.field}
      />
      <AppText tone="secondary">
        {failed ? "That didn't save. Please try again." : 'You can change this later.'}
      </AppText>
      <View style={styles.action}>
        <Button label="Continue" disabled={name === null} onPress={() => void next()} />
      </View>
    </IntroLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 44, lineHeight: 48, maxWidth: 460 },
  field: { height: 76, maxWidth: 400, width: '100%', borderRadius: radius.lg, fontSize: 30, fontFamily: fonts.heading },
  action: { alignSelf: 'flex-start', minWidth: 220 },
});
