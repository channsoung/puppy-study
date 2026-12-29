import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useBack } from '@/components/useBack';
import { useCompact } from '@/components/useLayout';
import { NameField } from '@/components/NameField';
import type { Look } from '@/database/repositories/look';
import { cleanPuppyName, MAX_NAME_LENGTH } from '@/modules/companion/name';
import type { PuppyActivity } from '@/modules/companion/poses';
import { SubjectChips } from '@/modules/focus/components/SubjectChips';
import { useFocusStore } from '@/modules/focus/store';
import { useLookStore } from '@/modules/look/store';
import { finishSetup } from '@/modules/onboarding/finish';
import { GrownUps } from '@/modules/onboarding/GrownUps';
import { SetupLayout } from '@/modules/onboarding/SetupLayout';
import { ParentGate } from '@/modules/parent/components/ParentGate';
import { findItem } from '@/modules/room/catalog';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { placeInRoom } from '@/modules/room/layout';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';
import { ShopArt } from '@/modules/shop/components/ShopArt';
import { GIFTS, isInUse, SHOP_TABS, tryOn, type ShopItem } from '@/modules/shop/shop';
import { colors, fonts, radius, space } from '@/theme';

type Step = 'nickname' | 'puppy' | 'room' | 'subjects' | 'gift' | 'grown-ups';

const EVERYTHING = SHOP_TABS.flatMap(({ items }) => items);
const free = (kind: ShopItem['kind']) => EVERYTHING.filter((item) => item.kind === kind && item.price === null);
const gifts = EVERYTHING.filter(({ id }) => (GIFTS as readonly string[]).includes(id));

const TITLES: Record<Step, string> = {
  nickname: 'What should your puppy call you?',
  puppy: 'Meet your puppy',
  room: 'Choose your room',
  subjects: 'What do you like to study?',
  gift: 'Pick a present!',
  'grown-ups': 'For grown-ups',
};
const ACTIVITY: Partial<Record<Step, PuppyActivity>> = { subjects: 'studying', gift: 'celebrating', puppy: 'happy' };

/** Makes the app the child's own. Shown once, to new children and to ones who used an older version. */
export default function SetupScreen() {
  const router = useRouter();
  const compact = useCompact();
  const { profile, setNickname, renamePuppy } = useAppStore();
  const savedLook = useLookStore((state) => state.look);
  const changeLook = useLookStore((state) => state.change);
  const subjects = useFocusStore((state) => state.subjects);
  const setFavorites = useFocusStore((state) => state.setFavorites);
  const placements = useRoomStore((state) => state.layouts.bedroom);

  // Decided once, because finishing changes the profile while this is still on screen.
  const [finished] = useState(profile?.personalizedAt != null);
  const [isNew] = useState(profile?.onboardedAt == null);
  const steps: Step[] = ['nickname', 'puppy', 'room', 'subjects', 'gift', ...(isNew ? (['grown-ups'] as const) : [])];

  const [index, setIndex] = useState(0);
  const [nickname, setNicknameDraft] = useState(profile?.nickname ?? '');
  const [puppyName, setPuppyName] = useState(profile?.puppyName ?? 'Coco');
  const [look, setLook] = useState<Look>(savedLook);
  const [favorites, setFavoritesDraft] = useState(() =>
    subjects.filter(({ favorite }) => favorite).map(({ id }) => id),
  );
  const [giftId, setGiftId] = useState<string | null>(null);
  const [settingPin, setSettingPin] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const goBack = () => {
    if (settingPin) setSettingPin(false);
    else if (index > 0) setIndex(index - 1);
    else BackHandler.exitApp();
  };
  useBack(goBack);

  if (finished) return <Redirect href="/" />;
  if (settingPin) {
    const back = () => setSettingPin(false);
    return <ParentGate changing onOpen={back} onCancel={back} />;
  }

  const step = steps[index] ?? 'nickname';
  const last = index === steps.length - 1;
  const name = cleanPuppyName(puppyName);
  const calls = cleanPuppyName(nickname);

  /** Each step is saved before the next one opens, so closing the app loses very little. */
  const save = async (): Promise<boolean> => {
    switch (step) {
      case 'nickname':
        return setNickname(calls);
      case 'puppy':
        return name !== null && (await renamePuppy(name)) && changeLook(look);
      case 'room':
        return changeLook(look);
      case 'subjects':
        return setFavorites(favorites);
      default:
        return true;
    }
  };

  const next = async () => {
    if (saving) return;
    setSaving(true);
    const saved = (await save()) && (!last || (await finishSetup(giftId)));
    setFailed(!saved);
    setSaving(false);
    if (!saved) return;
    if (last) router.replace(isNew ? '/onboarding/first-room' : '/home');
    else setIndex(index + 1);
  };

  const gift = step === 'gift' && giftId ? findItem(giftId) : undefined;
  const speech: Record<Step, string> = {
    nickname: calls ? `Hi ${calls}!` : 'Hi there!',
    puppy: name ? `I'm ${name}!` : 'What is my name?',
    room: 'This is our room.',
    subjects: 'I like them all!',
    gift: gift ? 'Oh, I love it!' : 'This one is free!',
    'grown-ups': "I'll wait right here.",
  };

  const choices = (
    label: string,
    items: readonly ShopItem[],
    onChoose: (item: ShopItem) => void,
    isOn: (item: ShopItem) => boolean,
  ) => (
    <View style={styles.group}>
      <AppText variant="h2">{label}</AppText>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.choices, compact && styles.choicesCompact]}
      >
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityLabel={item.name}
            accessibilityState={{ checked: isOn(item) }}
            onPress={() => onChoose(item)}
            style={[styles.choice, compact && styles.choiceCompact, isOn(item) && styles.on]}
          >
            <ShopArt item={item} width={compact ? 38 : 64} height={compact ? 38 : 54} />
          </Pressable>
        ))}
      </View>
    </View>
  );
  const lookChoices = (label: string, kind: ShopItem['kind']) =>
    choices(
      label,
      free(kind),
      (item) => setLook(tryOn(look, item)),
      (item) => isInUse(look, item),
    );

  return (
    <SetupLayout
      title={TITLES[step]}
      step={index}
      steps={steps.length}
      picture={(size) => (
        <RoomScene
          activity={ACTIVITY[step] ?? 'idle'}
          placements={
            gift && !placements.some(({ itemId }) => itemId === gift.id)
              ? [...placements, placeInRoom(gift, placements)]
              : placements
          }
          look={look}
          speech={speech[step]}
          preview={{ ...size, show: step === 'room' || step === 'gift' ? 'room' : 'close' }}
        />
      )}
      nextLabel={last ? 'All done!' : 'Next'}
      nextDisabled={saving || (step === 'puppy' && name === null) || (step === 'gift' && giftId === null)}
      onNext={() => void next()}
      onBack={index > 0 ? goBack : undefined}
    >
      {failed && <AppText>That didn&apos;t save. Please try again.</AppText>}

      {step === 'nickname' && (
        <>
          <NameField
            accessibilityLabel="Your nickname"
            placeholder="A nickname"
            placeholderTextColor={colors.textSecondary}
            value={nickname}
            onChangeText={setNicknameDraft}
            onSubmitEditing={() => void next()}
            maxLength={MAX_NAME_LENGTH}
            style={[styles.field, compact && styles.fieldCompact]}
          />
          <AppText tone="secondary">It stays on this device. You can leave it empty.</AppText>
        </>
      )}

      {step === 'puppy' && (
        <>
          <NameField
            accessibilityLabel="Puppy's name"
            value={puppyName}
            onChangeText={setPuppyName}
            maxLength={MAX_NAME_LENGTH}
            selectTextOnFocus
            style={[styles.field, compact && styles.fieldCompact]}
          />
          {lookChoices('Fur', 'coat')}
          {lookChoices('Bandana', 'bandana')}
        </>
      )}

      {step === 'room' && (
        <>
          {lookChoices('Walls', 'wall')}
          {lookChoices('Floor', 'floor')}
        </>
      )}

      {step === 'subjects' && (
        <>
          <AppText>Your favorites will be first when you study.</AppText>
          <SubjectChips chosen={favorites} onChange={setFavoritesDraft} />
        </>
      )}

      {step === 'gift' && (
        <View accessibilityRole="radiogroup" style={styles.gifts}>
          {gifts.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityLabel={item.name}
              accessibilityState={{ checked: item.id === giftId }}
              onPress={() => setGiftId(item.id)}
              style={[styles.choice, styles.gift, item.id === giftId && styles.on]}
            >
              <ShopArt item={item} width={compact ? 72 : 88} height={compact ? 80 : 110} />
              <AppText style={styles.giftName}>{item.name}</AppText>
            </Pressable>
          ))}
        </View>
      )}

      {step === 'grown-ups' && <GrownUps onSetPin={() => setSettingPin(true)} />}
    </SetupLayout>
  );
}

const styles = StyleSheet.create({
  field: { height: 64, borderRadius: radius.lg, fontSize: 26, fontFamily: fonts.heading },
  fieldCompact: { height: 52, borderRadius: radius.md, fontSize: 20 },
  group: { gap: space[2] },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  /** Six choices fit on one line, down to the smallest iPhone. */
  choicesCompact: { gap: 6 },
  choice: {
    padding: space[2],
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  choiceCompact: { padding: space[1], borderRadius: radius.md, borderWidth: 2 },
  on: { borderColor: colors.textPrimary, backgroundColor: colors.selected },
  gifts: { flexDirection: 'row', gap: space[3] },
  gift: { flex: 1, maxWidth: 180, paddingVertical: space[4], justifyContent: 'space-between', gap: space[2] },
  giftName: { fontFamily: fonts.bodyStrong, textAlign: 'center' },
});
