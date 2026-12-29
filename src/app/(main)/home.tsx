import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { useRoomStore } from '@/modules/room/store';
import { useAppStore } from '@/modules/settings/store';
import { space } from '@/theme';

const WELCOME_BACK: Record<string, string> = {
  'short-session': 'Thanks for sitting with me!',
  arranged: 'I love it like this!',
};
const PET_LINES = ['That tickles!', 'Best ear scratch ever.', 'I saved you a spot.', 'Can we read about foxes?'];
const SPEECH_MS = 3600;

export default function HomeScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { portrait, compact, content } = useLayout();
  const nickname = useAppStore((state) => state.profile?.nickname);
  const greeting = `Hi${nickname ? ` ${nickname}` : ''}! I'm happy to see you.`;
  /** Null shows the greeting. */
  const [speech, setSpeech] = useState<string | null>(WELCOME_BACK[from ?? ''] ?? null);
  const placements = useRoomStore((state) => state.placements);
  const pets = useRef(0);
  const hush = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (hush.current) clearTimeout(hush.current);
    },
    [],
  );

  const say = (text: string) => {
    if (hush.current) clearTimeout(hush.current);
    setSpeech(text);
    AccessibilityInfo.announceForAccessibility(text);
    hush.current = setTimeout(() => setSpeech(null), SPEECH_MS);
  };

  const pet = () => {
    say(PET_LINES[pets.current % PET_LINES.length] ?? greeting);
    pets.current += 1;
  };

  return (
    <View style={styles.root}>
      <RoomScene
        activity="idle"
        placements={placements}
        speech={speech ?? greeting}
        onPet={pet}
        onItemPress={(item) => say(item.line)}
      />
      {compact ? (
        <View pointerEvents="box-none" style={[styles.start, styles.both, { bottom: content.bottom - 10 }]}>
          <Button variant="secondary" label="Arrange room" onPress={() => router.replace('/room/arrange')} />
          <Button label="Start studying" onPress={() => router.navigate('/focus')} />
        </View>
      ) : (
        <>
          {/* Landscape centers the button under Coco, who sits right of the middle. */}
          <View
            pointerEvents="box-none"
            style={[styles.start, { bottom: content.bottom - 10, left: portrait ? 0 : '7.2%' }]}
          >
            <Button label="Start studying" onPress={() => router.navigate('/focus')} />
          </View>
          <View style={[styles.arrange, { bottom: content.bottom - 10, right: content.right }]}>
            <Button variant="secondary" label="Arrange room" onPress={() => router.replace('/room/arrange')} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  arrange: { position: 'absolute' },
  start: { position: 'absolute', right: 0, alignItems: 'center' },
  both: { left: 0, flexDirection: 'row', justifyContent: 'center', gap: space[2] },
});
