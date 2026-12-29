import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { STATUS_HEIGHT, useLayout } from '@/components/useLayout';
import { getLevel } from '@/modules/rewards/rules';
import { useProgressStore } from '@/modules/rewards/store';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { RoomSwitch } from '@/modules/room/components/RoomSwitch';
import { getRoom, ROOMS } from '@/modules/room/rooms';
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
  const { room, layouts, enter } = useRoomStore();
  const { level } = getLevel(useProgressStore((state) => state.totalXp));
  const here = getRoom(room);
  const other = ROOMS.find(({ id }) => id !== room);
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

  const go = () => {
    if (!other) return;
    if (level >= other.level) {
      enter(other.id);
      say(other.hello);
    } else {
      say(`The ${other.word} opens at level ${other.level}. You're at level ${level}!`);
    }
  };
  const arrangeLabel = `Arrange ${here.word}`;

  return (
    <View style={styles.root}>
      <RoomScene
        // A new key puts the lamps out and wakes Coco when leaving.
        key={room}
        room={room}
        activity="idle"
        placements={layouts[room]}
        speech={speech ?? greeting}
        onPet={pet}
        onItemPress={(item) => say(item.line)}
      />
      {other && (
        <View
          style={[styles.switch, { top: content.top + (compact ? STATUS_HEIGHT + space[2] : 0), left: content.left }]}
        >
          <RoomSwitch to={other} open={level >= other.level} onPress={go} />
        </View>
      )}
      {compact ? (
        <View pointerEvents="box-none" style={[styles.start, styles.both, { bottom: content.bottom - 10 }]}>
          <Button variant="secondary" label={arrangeLabel} onPress={() => router.replace('/room/arrange')} />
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
            <Button variant="secondary" label={arrangeLabel} onPress={() => router.replace('/room/arrange')} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  switch: { position: 'absolute' },
  arrange: { position: 'absolute' },
  start: { position: 'absolute', right: 0, alignItems: 'center' },
  both: { left: 0, flexDirection: 'row', justifyContent: 'center', gap: space[2] },
});
