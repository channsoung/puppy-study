import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { useRoomStore } from '@/modules/room/store';

const GREETING = "Hi! I'm happy to see you.";
const WELCOME_BACK: Record<string, string> = {
  'short-session': 'Thanks for sitting with me!',
  arranged: 'I love it like this!',
};
const PET_LINES = ['That tickles!', 'Best ear scratch ever.', 'I saved you a spot.', 'Can we read about foxes?'];
const SPEECH_MS = 3600;

export default function HomeScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { portrait, content } = useLayout();
  const [speech, setSpeech] = useState(WELCOME_BACK[from ?? ''] ?? GREETING);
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
    hush.current = setTimeout(() => setSpeech(GREETING), SPEECH_MS);
  };

  const pet = () => {
    say(PET_LINES[pets.current % PET_LINES.length] ?? GREETING);
    pets.current += 1;
  };

  return (
    <View style={styles.root}>
      <RoomScene
        activity="idle"
        placements={placements}
        speech={speech}
        onPet={pet}
        onItemPress={(item) => say(item.line)}
      />
      {/* Landscape centers the button under Coco, who sits right of the middle. */}
      <View pointerEvents="box-none" style={[styles.start, { bottom: content.bottom - 10, left: portrait ? 0 : '7.2%' }]}>
        <Button label="Start studying" onPress={() => router.navigate('/focus')} />
      </View>
      <View style={[styles.arrange, { bottom: content.bottom - 10, right: content.right }]}>
        <Button variant="secondary" label="Arrange room" onPress={() => router.replace('/room/arrange')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  arrange: { position: 'absolute' },
  start: { position: 'absolute', right: 0, alignItems: 'center' },
});
