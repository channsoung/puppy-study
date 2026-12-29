import type { Database } from '../types';

export interface Profile {
  puppyName: string;
  createdAt: string;
  /** Null until the child first enters the room. */
  onboardedAt: string | null;
  /** What Coco calls the child. Null when they skipped it. */
  nickname: string | null;
  /** Null until the child finishes choosing their own look, and their gift. */
  personalizedAt: string | null;
}

export async function getProfile(db: Database): Promise<Profile> {
  const row = await db.getFirstAsync<{
    puppy_name: string;
    created_at: string;
    onboarded_at: string | null;
    nickname: string | null;
    personalized_at: string | null;
  }>(
    'SELECT puppy_name, created_at, onboarded_at, nickname, personalized_at FROM app_profile WHERE id = 1',
    [],
  );
  if (!row) throw new Error('The profile row is missing.');
  return {
    puppyName: row.puppy_name,
    createdAt: row.created_at,
    onboardedAt: row.onboarded_at,
    nickname: row.nickname,
    personalizedAt: row.personalized_at,
  };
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

export async function saveNickname(db: Database, nickname: string | null): Promise<void> {
  await db.runAsync('UPDATE app_profile SET nickname = ? WHERE id = 1', [nickname]);
}

/** Finishes personalizing and gives the gift, together and only once. Returns false the second time. */
export async function finishPersonalizing(db: Database, giftId: string | null, now: number): Promise<boolean> {
  let first = false;
  await db.withTransactionAsync(async () => {
    const time = new Date(now).toISOString();
    const done = await db.runAsync(
      'UPDATE app_profile SET personalized_at = ? WHERE id = 1 AND personalized_at IS NULL',
      [time],
    );
    first = Number(done.changes) === 1;
    if (first && giftId !== null) {
      await db.runAsync('INSERT OR IGNORE INTO inventory (catalog_item_id, acquired_at) VALUES (?, ?)', [giftId, time]);
    }
  });
  return first;
}
