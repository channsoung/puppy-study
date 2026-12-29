import type { Database } from '../types';

export interface Settings {
  soundEnabled: boolean;
  reducedMotion: boolean;
}

export async function getSettings(db: Database): Promise<Settings> {
  const row = await db.getFirstAsync<{ sound_enabled: number; reduced_motion: number }>(
    'SELECT sound_enabled, reduced_motion FROM app_settings WHERE id = 1',
    [],
  );
  if (!row) throw new Error('The settings row is missing.');
  return { soundEnabled: row.sound_enabled === 1, reducedMotion: row.reduced_motion === 1 };
}

export async function saveSettings(db: Database, settings: Settings, now: Date = new Date()): Promise<void> {
  await db.runAsync('UPDATE app_settings SET sound_enabled = ?, reduced_motion = ?, updated_at = ? WHERE id = 1', [
    settings.soundEnabled ? 1 : 0,
    settings.reducedMotion ? 1 : 0,
    now.toISOString(),
  ]);
}
