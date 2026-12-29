import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { useLayout } from '@/components/useLayout';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { SettingsPanel } from '@/modules/settings/components/SettingsPanel';
import { colors, radius } from '@/theme';

const GREETING = "Hi! I'm happy to see you.";
const SHORT_SESSION = 'Thanks for sitting with me!';
const PET_LINES = ['That tickles!', 'Best ear scratch ever.', 'I saved you a spot.', 'Can we read about foxes?'];
const SPEECH_MS = 3600;

export default function HomeScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { portrait, content } = useLayout();
  const [speech, setSpeech] = useState(from === 'short-session' ? SHORT_SESSION : GREETING);
  const [showSettings, setShowSettings] = useState(false);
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
      <RoomScene activity="idle" speech={speech} onPet={pet} onItemPress={(item) => say(item.line)} />
      {/* Landscape centers the button under Coco, who sits right of the middle. */}
      <View pointerEvents="box-none" style={[styles.start, { bottom: content.bottom - 10, left: portrait ? 0 : '7.2%' }]}>
        <Button label="Start studying" onPress={() => router.navigate('/focus')} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        onPress={() => setShowSettings(true)}
        style={[styles.settings, { top: content.top, right: content.right }]}
      >
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path d="M4 7 H11 M17 7 H20 M4 17 H7 M13 17 H20" stroke={colors.textPrimary} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={14} cy={7} r={3} stroke={colors.textPrimary} strokeWidth={2} />
          <Circle cx={10} cy={17} r={3} stroke={colors.textPrimary} strokeWidth={2} />
        </Svg>
      </Pressable>
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  start: { position: 'absolute', right: 0, alignItems: 'center' },
  settings: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
