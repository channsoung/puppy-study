import type { Database } from '../types';

/** How Coco and the room look. Each value is an ID from `src/modules/look/options.ts`. */
export interface Look {
  coat: string;
  bandana: string;
  hat: string | null;
  glasses: string | null;
  /** Worn instead of the bandana. */
  neck: string | null;
  wall: string;
  floor: string;
}

export async function getLook(db: Database): Promise<Look> {
  const row = await db.getFirstAsync<Look>(
    'SELECT coat, bandana, hat, glasses, neck, wall, floor FROM app_profile WHERE id = 1',
    [],
  );
  if (!row) throw new Error('The profile row is missing.');
  return { ...row };
}

/** Fails, and changes nothing, if any of `mustOwn` has not been bought. */
export async function saveLook(db: Database, look: Look, mustOwn: readonly string[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const id of mustOwn) {
      if (!(await db.getFirstAsync('SELECT id FROM inventory WHERE catalog_item_id = ?', [id]))) {
        throw new Error(`"${id}" is not owned.`);
      }
    }
    await db.runAsync(
      'UPDATE app_profile SET coat = ?, bandana = ?, hat = ?, glasses = ?, neck = ?, wall = ?, floor = ? WHERE id = 1',
      [look.coat, look.bandana, look.hat, look.glasses, look.neck, look.wall, look.floor],
    );
  });
}
