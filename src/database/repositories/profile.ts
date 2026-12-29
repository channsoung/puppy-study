import type { Database } from '../types';

export interface Profile {
  puppyName: string;
  createdAt: string;
}

export async function getProfile(db: Database): Promise<Profile> {
  const row = await db.getFirstAsync<{ puppy_name: string; created_at: string }>(
    'SELECT puppy_name, created_at FROM app_profile WHERE id = 1',
    [],
  );
  if (!row) throw new Error('The profile row is missing.');
  return { puppyName: row.puppy_name, createdAt: row.created_at };
}
