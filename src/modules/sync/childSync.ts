import { inOrder } from '@/database/queue';
import { getProfile } from '@/database/repositories/profile';
import { mergeTasks } from '@/database/repositories/tasks';
import type { Database } from '@/database/types';
import { createBackup, readBackup, type ReadResult } from '@/modules/backup/backup';
import { toLocalDate } from '@/modules/focus/session';

import { SyncError, type Api } from './api';
import { fingerprint, seal, unseal } from './crypto';
import { addRemoteTasks, changeRemoteTask, forgetRemoteTasks, getRemoteTasks, putChild } from './family';
import { isExpired, sameTask } from './tasks';

/** One a day, so a damaged one can never push out all the good ones. */
export const KEEP_BACKUPS = 14;

export async function getChildId(db: Database): Promise<string> {
  const row = await db.getFirstAsync<{ id: string | null }>('SELECT child_id AS id FROM app_profile WHERE id = 1', []);
  if (!row?.id) throw new Error('The child ID is missing.');
  return row.id;
}

/** Sends the names if they changed. Returns what was sent, to compare next time. */
export async function syncChild(api: Api, code: string, db: Database, sent: string | null): Promise<string> {
  const [id, { nickname, puppyName }] = await inOrder(
    async () => [await getChildId(db), await getProfile(db)] as const,
  );
  const print = await fingerprint([id, nickname, puppyName]);
  if (print !== sent) await putChild(api, code, { id, nickname, puppyName });
  return print;
}

export const isChildOnline = async (api: Api, childId: string) =>
  (await api.read('children', { select: 'child_id', child_id: `eq.${childId}` })).length > 0;

const TRIES = 4;

/** Returns whether the list on this device changed. */
export async function syncTasks(api: Api, code: string, db: Database, now: number): Promise<boolean> {
  const childId = await getChildId(db);
  let changedHere = false;
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    const remote = await getRemoteTasks(api, code, childId);
    const known = new Map(remote.map((entry) => [entry.task.id, entry]));
    const { tasks, changed } = await inOrder(async () => {
      // A backup of another child was restored in the meantime. The next sync is for that child.
      if ((await getChildId(db)) !== childId) throw new SyncError('failed', 'The child changed.');
      return mergeTasks(
        db,
        remote.map(({ task }) => task),
        now,
      );
    });
    changedHere ||= changed;

    const missing = tasks.filter(({ id }) => !known.has(id));
    let complete = (await addRemoteTasks(api, code, childId, missing)) === missing.length;
    for (const task of tasks) {
      const theirs = known.get(task.id);
      if (!theirs || sameTask(theirs.task, task)) continue;
      complete = (await changeRemoteTask(api, code, childId, task, theirs.version)) && complete;
    }
    if (complete) {
      await forgetRemoteTasks(
        api,
        childId,
        remote.map(({ task }) => task).filter((task) => isExpired(task, now)),
        now,
      );
      return changedHere;
    }
    // Another device changed something in between, so it starts again from the newest.
  }
  throw new SyncError('failed', 'The list kept changing.');
}

const backupPlace = (childId: string, day: string) => `backup:${childId}:${day}`;

/** Sends today's backup if anything changed. Returns what was sent, to compare next time. */
export async function syncBackup(
  api: Api,
  code: string,
  db: Database,
  sent: string | null,
  now: number,
): Promise<string> {
  const [childId, backup] = await inOrder(async () => [await getChildId(db), await createBackup(db, now)] as const);
  const print = await fingerprint([childId, backup.tables]);
  if (print === sent) return print;

  const day = toLocalDate(now);
  const data = await seal(code, backupPlace(childId, day), backup);
  await api.put('backups', { child_id: childId, day, data }, 'owner,child_id,day');
  const [old] = await api.read<{ day: string }>('backups', {
    select: 'day',
    child_id: `eq.${childId}`,
    order: 'day.desc',
    offset: String(KEEP_BACKUPS),
    limit: '1',
  });
  if (old) await api.remove('backups', { child_id: `eq.${childId}`, day: `lte.${old.day}` });
  return print;
}

export interface BackupDay {
  day: string;
  savedAt: string;
}

/** Newest first. */
export async function getBackupDays(api: Api, childId: string): Promise<BackupDay[]> {
  const rows = await api.read<{ day: string; saved_at: string }>('backups', {
    select: 'day,saved_at',
    child_id: `eq.${childId}`,
    order: 'day.desc',
  });
  return rows.map(({ day, saved_at: savedAt }) => ({ day, savedAt }));
}

export async function getOnlineBackup(api: Api, code: string, childId: string, day: string): Promise<ReadResult> {
  const [row] = await api.read<{ data: string }>('backups', {
    select: 'data',
    child_id: `eq.${childId}`,
    day: `eq.${day}`,
  });
  if (!row) return { ok: false, reason: 'invalid' };
  return readBackup(JSON.stringify(await unseal(code, backupPlace(childId, day), row.data)));
}
