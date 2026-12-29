import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import chime from '../../../assets/chime.wav';

let player: AudioPlayer | null = null;

/** A soft sound when time is up and the app is open. */
export async function playChime(): Promise<void> {
  try {
    // Stays quiet when the iPad is muted, and never stops music from another app.
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    player ??= createAudioPlayer(chime);
    await player.seekTo(0);
    player.play();
  } catch (error) {
    console.warn('Could not play the chime', error);
  }
}
