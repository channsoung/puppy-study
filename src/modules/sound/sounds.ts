import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useAppStore } from '@/modules/settings/store';

import chime from '../../../assets/sounds/chime.wav';
import drum from '../../../assets/sounds/drum.wav';
import newItem from '../../../assets/sounds/new-item.wav';
import tune from '../../../assets/sounds/tune.wav';

/** Extra feedback only. Everything a sound says is also shown on screen. */
const SOUNDS = { chime, drum, newItem, tune };

const players: Partial<Record<keyof typeof SOUNDS, AudioPlayer>> = {};

export async function playSound(name: keyof typeof SOUNDS): Promise<void> {
  if (!useAppStore.getState().settings.soundEnabled) return;
  try {
    // Stays quiet when the iPad is muted, and never stops music from another app.
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    const player = (players[name] ??= createAudioPlayer(SOUNDS[name]));
    await player.seekTo(0);
    player.play();
  } catch (error) {
    console.warn('Could not play a sound', error);
  }
}
