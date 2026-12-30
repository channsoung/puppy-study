import type { StudyRules } from '@/modules/rewards/rules';
import { readStudySound, type StudySound } from '@/modules/sound/studySounds';

import type { Database } from '../types';

export interface Settings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  /** Whether to send a message when time is up and the app is closed. */
  notificationsEnabled: boolean;
  /** Plays quietly while the timer runs. */
  studySound: StudySound;
}

export async function getSettings(db: Database): Promise<Settings> {
  const row = await db.getFirstAsync<{
    sound_enabled: number;
    reduced_motion: number;
    notifications_enabled: number;
    study_sound: string;
  }>('SELECT sound_enabled, reduced_motion, notifications_enabled, study_sound FROM app_settings WHERE id = 1', []);
  if (!row) throw new Error('The settings row is missing.');
  return {
    soundEnabled: row.sound_enabled === 1,
    reducedMotion: row.reduced_motion === 1,
    notificationsEnabled: row.notifications_enabled === 1,
    studySound: readStudySound(row.study_sound),
  };
}

export async function saveSettings(db: Database, settings: Settings, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `UPDATE app_settings SET sound_enabled = ?, reduced_motion = ?, notifications_enabled = ?, study_sound = ?, updated_at = ?
     WHERE id = 1`,
    [
      settings.soundEnabled ? 1 : 0,
      settings.reducedMotion ? 1 : 0,
      settings.notificationsEnabled ? 1 : 0,
      settings.studySound,
      now.toISOString(),
    ],
  );
}

export async function saveStudyRules(db: Database, rules: StudyRules, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `UPDATE app_settings SET daily_limit_minutes = ?, daily_goal_minutes = ?, daily_coin_limit = ?,
       coins_per_ten_minutes = ?, updated_at = ? WHERE id = 1`,
    [
      rules.dailyLimitMinutes,
      rules.dailyGoalMinutes,
      rules.dailyCoinLimit,
      rules.coinsPerTenMinutes,
      now.toISOString(),
    ],
  );
}
