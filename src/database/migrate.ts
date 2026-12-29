import { migrations as appMigrations } from './migrations';
import type { Database } from './types';

/** Applies every migration the device has not run yet. Each one succeeds fully or not at all. */
export async function migrate(db: Database, migrations: readonly string[] = appMigrations): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const current = row?.user_version ?? 0;

  if (current > migrations.length) {
    throw new Error(`Saved data is version ${current}, but this app only knows version ${migrations.length}.`);
  }

  for (const [index, sql] of migrations.entries()) {
    const version = index + 1;
    if (version <= current) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
      await db.execAsync(`PRAGMA user_version = ${version}`);
    });
  }
  return migrations.length;
}
