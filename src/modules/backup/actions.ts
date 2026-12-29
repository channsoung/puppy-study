import { getDatabase } from '@/database/client';
import { inOrder } from '@/database/queue';
import { toLocalDate } from '@/modules/focus/session';
import { loadSavedData } from '@/modules/loadSavedData';
import { useProgressStore } from '@/modules/rewards/store';

import { createBackup, readBackup, restoreBackup, type Backup, type ReadResult } from './backup';
import { pickText, shareText } from './files';

export async function saveBackup(): Promise<void> {
  const now = Date.now();
  const db = await getDatabase();
  const backup = await inOrder(() => createBackup(db, now));
  await shareText(`puppy-study-${toLocalDate(now)}.json`, JSON.stringify(backup));
}

/** Returns null if the parent cancels. Nothing changes until `applyBackup`. */
export async function chooseBackup(): Promise<ReadResult | null> {
  const text = await pickText();
  return text === null ? null : readBackup(text);
}

export async function applyBackup(backup: Backup): Promise<void> {
  const db = await getDatabase();
  await inOrder(() => restoreBackup(db, backup, Date.now()));
  await loadSavedData();
  await useProgressStore.getState().refresh();
}
