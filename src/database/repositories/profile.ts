import type { Database } from '../types';

export interface Profile {
  puppyName: string;
  createdAt: string;
  /** Null until the child first enters the room. */
  onboardedAt: string | null;
}

export async function getProfile(db: Database): Promise<Profile> {
  const row = await db.getFirstAsync<{ puppy_name: string; created_at: string; onboarded_at: string | null }>(
    'SELECT puppy_name, created_at, onboarded_at FROM app_profile WHERE id = 1',
    [],
  );
  if (!row) throw new Error('The profile row is missing.');
  return { puppyName: row.puppy_name, createdAt: row.created_at, onboardedAt: row.onboarded_at };
}

export async function savePuppyName(db: Database, name: string): Promise<void> {
  await db.runAsync('UPDATE app_profile SET puppy_name = ? WHERE id = 1', [name]);
}

/** Different on every install. Ties the Parent PIN to this copy of the app's data. */
export async function getInstallId(db: Database): Promise<string> {
  const row = await db.getFirstAsync<{ id: string | null }>('SELECT install_id AS id FROM app_profile WHERE id = 1', []);
  if (!row?.id) throw new Error('The install ID is missing.');
  return row.id;
}

/** Keeps the first date if it is called again. */
export async function finishOnboarding(db: Database, now: Date = new Date()): Promise<void> {
  await db.runAsync('UPDATE app_profile SET onboarded_at = COALESCE(onboarded_at, ?) WHERE id = 1', [
    now.toISOString(),
  ]);
}
