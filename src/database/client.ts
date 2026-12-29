import { openDatabaseAsync } from 'expo-sqlite';

import { migrate } from './migrate';
import type { Database } from './types';

let opening: Promise<Database> | null = null;

async function open(): Promise<Database> {
  const db = await openDatabaseAsync('puppy-study.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
  return db;
}

/** Opens and migrates the database once. A failed attempt can be retried. */
export function getDatabase(): Promise<Database> {
  opening ??= open().catch((error: unknown) => {
    opening = null;
    throw error;
  });
  return opening;
}
