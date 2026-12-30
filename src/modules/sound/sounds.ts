import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useAppStore } from '@/modules/settings/store';

import chime from '../../../assets/sounds/chime.wav';
import drum from '../../../assets/sounds/drum.wav';
import newItem from '../../../assets/sounds/new-item.wav';
import rain from '../../../assets/sounds/rain.wav';
import tune from '../../../assets/sounds/tune.wav';
import waves from '../../../assets/sounds/waves.wav';
import wind from '../../../assets/sounds/wind.wav';

import type { StudySound } from './studySounds';

/** Extra feedback only. Everything a sound says is also shown on screen. */
const SOUNDS = { chime, drum, newItem, tune };

/** These repeat without a gap. scripts/make-study-sounds.js makes them. */
const LOOPS = { rain, waves, wind };

const players: Partial<Record<keyof typeof SOUNDS, AudioPlayer>> = {};

// Stays quiet when the device is muted, and never stops music from another app.
const prepare = () => setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });

export async function playSound(name: keyof typeof SOUNDS): Promise<void> {
  if (!useAppStore.getState().settings.soundEnabled) return;
  try {
    await prepare();
    const player = (players[name] ??= createAudioPlayer(SOUNDS[name]));
    await player.seekTo(0);
    player.play();
  } catch (error) {
    console.warn('Could not play a sound', error);
  }
}

let wanted: StudySound = 'off';
let loop: { name: StudySound; player: AudioPlayer } | null = null;

/** Plays one sound over and over until it is changed or switched off. Safe to call again. */
export async function setStudySound(name: StudySound): Promise<void> {
  wanted = name;
  try {
    if (name === 'off') {
      loop?.player.pause();
      return;
    }
    await prepare();
    // It may have been changed while waiting.
    if (wanted !== name) return;
    if (loop?.name !== name) {
      loop?.player.remove();
      const player = createAudioPlayer(LOOPS[name]);
      player.loop = true;
      player.volume = 0.5;
      loop = { name, player };
    }
    loop.player.play();
  } catch (error) {
    console.warn('Could not play the study sound', error);
  }
}
