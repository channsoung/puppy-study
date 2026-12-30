import { migrate } from '@/database/migrate';
import { saveNickname } from '@/database/repositories/profile';
import { addTask, removeTask, getTasks, setTaskDone } from '@/database/repositories/tasks';
import { createTestDatabase } from '@/database/testDatabase';
import type { Database } from '@/database/types';
import { ANY_TIME, getMovedPosition } from '@/modules/activities/when';
import { restoreBackup } from '@/modules/backup/backup';

import {
  getBackupDays,
  getChildId,
  getOnlineBackup,
  KEEP_BACKUPS,
  syncBackup,
  syncChild,
  syncTasks,
} from './childSync';
import { formatFamilyCode, makeFamilyCode, readFamilyCode, seal, unseal } from './crypto';
import { makeFakeApi } from './fakeApi';
import {
  addRemoteTasks,
  checkFamily,
  createFamily,
  editTask,
  getChildName,
  getChildren,
  getRemoteTasks,
} from './family';
import { KEEP_REMOVED_MS, mergeTask, readTask, type SyncTask } from './tasks';

type MockOptions = { additionalData: Uint8Array };
jest.mock('expo-crypto', () => {
  const crypto = jest.requireActual<typeof import('node:crypto')>('node:crypto');

  return {
    CryptoDigestAlgorithm: { SHA256: 'sha256' },
    digestStringAsync: async (name: string, text: string) => crypto.createHash(name).update(text).digest('hex'),
    getRandomBytes: (size: number) => new Uint8Array(crypto.randomBytes(size)),
    AESEncryptionKey: { import: async (bytes: Uint8Array) => bytes },
    AESSealedData: { fromCombined: (text: string) => Buffer.from(text, 'base64') },
    aesEncryptAsync: async (text: Uint8Array, key: Uint8Array, { additionalData }: MockOptions) => {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-128-gcm', key, iv).setAAD(additionalData);
      const all = Buffer.concat([iv, cipher.update(text), cipher.final(), cipher.getAuthTag()]);
      return { combined: async () => all.toString('base64') };
    },
    aesDecryptAsync: async (all: Uint8Array, key: Uint8Array, { additionalData }: MockOptions) => {
      const cipher = crypto.createDecipheriv('aes-128-gcm', key, all.subarray(0, 12)).setAAD(additionalData);
      cipher.setAuthTag(all.subarray(-16));
      return new Uint8Array(Buffer.concat([cipher.update(all.subarray(12, -16)), cipher.final()]));
    },
  };
});

const T0 = Date.parse('2027-01-10T10:00:00.000Z');
const DAY = 86_400_000;

let online: ReturnType<typeof makeFakeApi>;
let code: string;
let db: Database;
let childId: string;

async function newDevice() {
  const device = createTestDatabase();
  await migrate(device);
  return device;
}
const titles = async (device = db) => (await getTasks(device)).map(({ title }) => title);
const remote = async () => (await getRemoteTasks(online.api, code, childId)).map(({ task }) => task);
const find = async (title: string) => (await remote()).find((task) => task.title === title)!;
const sync = (now: number, device = db) => syncTasks(online.api, code, device, now);

beforeEach(async () => {
  online = makeFakeApi();
  code = await makeFamilyCode();
  await createFamily(online.api, code);
  db = await newDevice();
  childId = await getChildId(db);
  await syncChild(online.api, code, db, null);
});

describe('family code', () => {
  test('can be typed in any way, and catches mistakes', async () => {
    const shown = formatFamilyCode(code);
    expect(shown).toMatch(/^([A-Z2-9]{4}-){6}[A-Z2-9]{4}$/);
    expect(await readFamilyCode(` ${shown.toLowerCase().replace(/-/g, ' ')} `)).toBe(code);
    expect(await readFamilyCode(code.slice(1))).toBeNull();
    expect(await readFamilyCode('')).toBeNull();
    let missed = 0;
    for (let at = 0; at < code.length; at += 1) {
      const wrong = code.slice(0, at) + (code[at] === 'A' ? 'B' : 'A') + code.slice(at + 1);
      if ((await readFamilyCode(wrong)) !== null) missed += 1;
    }
    // Two letters catch about 99.9% of mistakes.
    expect(missed).toBeLessThanOrEqual(1);
  });

  test('only the right code opens the family', async () => {
    expect(await checkFamily(online.api, code)).toBe('right');
    expect(await checkFamily(online.api, await makeFamilyCode())).toBe('wrong');
    expect(await checkFamily(online.api, null)).toBe('wrong');
    expect(await checkFamily(makeFakeApi().api, code)).toBe('none');
  });

  test('data that was changed, or moved to another place, does not open', async () => {
    const data = await seal(code, 'task:a:1', { title: 'Réad 🦊' });
    expect(await unseal(code, 'task:a:1', data)).toEqual({ title: 'Réad 🦊' });
    await expect(unseal(code, 'task:b:1', data)).rejects.toThrow();
    const bytes = Buffer.from(data, 'base64');
    bytes[14]! ^= 1;
    await expect(unseal(code, 'task:a:1', bytes.toString('base64'))).rejects.toThrow();
  });
});

test('nothing readable about the child is stored online', async () => {
  await saveNickname(db, 'Starlight');
  await addTask(db, { title: 'Secret spelling list', subjectId: 'reading', ...ANY_TIME }, T0);
  await syncChild(online.api, code, db, null);
  await sync(T0);
  await syncBackup(online.api, code, db, null, T0);
  const stored = JSON.stringify(online.tables);
  for (const word of ['Starlight', 'Coco', 'Secret', 'spelling', 'reading', code]) expect(stored).not.toContain(word);
  expect(await getChildren(online.api, code)).toEqual([{ id: childId, nickname: 'Starlight', puppyName: 'Coco' }]);
  expect(getChildName({ nickname: null, puppyName: 'Coco' })).toBe("Coco's friend");
});

describe('shared list', () => {
  test('changes from both sides meet', async () => {
    await addTask(db, { title: 'Read a page', subjectId: 'reading', ...ANY_TIME }, T0);
    await sync(T0);

    // A parent adds one at the top, and changes the words of the other.
    const page = await find('Read a page');
    const added: SyncTask = { ...page, id: 'a'.repeat(32), title: 'Times tables', position: page.position - 1 };
    await addRemoteTasks(online.api, code, childId, [added]);
    await editTask(online.api, code, childId, page.id, { title: 'Read two pages' }, T0 + 1000);

    // Meanwhile the child ticks the old one, offline and a little earlier.
    await setTaskDone(db, (await getTasks(db))[0]!.id, true, T0 + 500);
    expect(await sync(T0 + 2000)).toBe(true);
    expect(await getTasks(db)).toMatchObject([
      { title: 'Times tables', doneAt: null },
      { title: 'Read two pages', doneAt: expect.any(String) },
    ]);
    expect((await find('Read two pages')).doneAt).not.toBeNull();
    // Nothing is left to do.
    const before = JSON.stringify(online.tables.tasks);
    expect(await sync(T0 + 3000)).toBe(false);
    expect(JSON.stringify(online.tables.tasks)).toBe(before);
  });

  test('a parent removing a task takes it off the list for good', async () => {
    await addTask(db, { title: 'Old homework', subjectId: 'math', ...ANY_TIME }, T0);
    await sync(T0);
    await editTask(online.api, code, childId, (await find('Old homework')).id, { removed: true }, T0 + 1000);
    await sync(T0 + 2000);
    expect(await titles()).toEqual([]);
    await sync(T0 + 3000);
    expect(await titles()).toEqual([]);

    // The marker goes away on both sides, and the task still does not come back.
    await sync(T0 + KEEP_REMOVED_MS + 5000);
    expect(online.tables.tasks).toHaveLength(0);
    await sync(T0 + KEEP_REMOVED_MS + 6000);
    expect(online.tables.tasks).toHaveLength(0);
    expect(await titles()).toEqual([]);
  });

  test('a task the child clears is gone for the parent too', async () => {
    await addTask(db, { title: 'Done thing', subjectId: 'math', ...ANY_TIME }, T0);
    const { id } = (await getTasks(db))[0]!;
    await setTaskDone(db, id, true, T0);
    await removeTask(db, id, T0 + 1);
    await sync(T0 + 2);
    expect((await remote()).filter(({ removed }) => !removed)).toEqual([]);
  });

  test('a change in the middle of a sync is not lost', async () => {
    await addTask(db, { title: 'Draw', subjectId: 'other', ...ANY_TIME }, T0);
    await sync(T0);
    const { id } = await find('Draw');
    await setTaskDone(db, (await getTasks(db))[0]!.id, true, T0 + 1000);
    online.beforeNextChange(() => editTask(online.api, code, childId, id, { title: 'Draw a fox' }, T0 + 1500));
    await sync(T0 + 2000);
    expect(await getTasks(db)).toMatchObject([{ title: 'Draw a fox', doneAt: expect.any(String) }]);
    expect(await find('Draw a fox')).toMatchObject({ doneAt: expect.any(String) });
  });

  test('restoring another child during a sync does not mix the lists', async () => {
    await addTask(db, { title: 'Mine', subjectId: 'math', ...ANY_TIME }, T0);
    await sync(T0);
    const read = online.api.read;
    online.api.read = async (table, query) => {
      const rows = await read(table, query);
      await db.runAsync('UPDATE app_profile SET child_id = ? WHERE id = 1', ['f'.repeat(32)]);
      return rows as never;
    };
    await editTask(online.api, code, childId, (await find('Mine')).id, { title: 'Changed' }, T0 + 1000);
    await db.runAsync('UPDATE app_profile SET child_id = ? WHERE id = 1', [childId]);
    await expect(sync(T0 + 2000)).rejects.toThrow();
    expect(await titles()).toEqual(['Mine']);
  });

  test('a device with a slow clock can still change something', async () => {
    await addTask(db, { title: 'Read', subjectId: 'reading', ...ANY_TIME }, T0);
    await sync(T0);
    const { id } = await find('Read');
    await editTask(online.api, code, childId, id, { title: 'Read more' }, T0 - DAY);
    await sync(T0 + 10);
    expect(await titles()).toEqual(['Read more']);
  });

  test('both sides choose the same winner when times are equal', () => {
    const a: SyncTask = {
      id: '1',
      title: 'A',
      subjectId: 'math',
      position: 0,
      removed: false,
      editedAt: 5,
      doneAt: null,
      doneEditedAt: 5,
      ...ANY_TIME,
    };
    const b = { ...a, title: 'B', doneAt: 'x' };
    expect(mergeTask(a, b)).toEqual(mergeTask(b, a));
  });

  test('the day and the weekdays reach the other side', async () => {
    await addTask(db, { title: 'Read', subjectId: 'reading', dueOn: '2027-01-12', repeatDays: 0 }, T0);
    await sync(T0);
    const { id, dueOn } = await find('Read');
    expect(dueOn).toBe('2027-01-12');
    await editTask(online.api, code, childId, id, { dueOn: null, repeatDays: 62 }, T0 + 1000);
    await sync(T0 + 2000);
    expect(await getTasks(db)).toMatchObject([{ dueOn: null, repeatDays: 62 }]);
  });

  test('an older app that does not know days cannot remove them by ticking a task', () => {
    const mine: SyncTask = {
      id: '1',
      title: 'Read',
      subjectId: 'reading',
      position: 0,
      removed: false,
      editedAt: 5,
      doneAt: null,
      doneEditedAt: 5,
      dueOn: null,
      repeatDays: 127,
    };
    const old = { ...mine, ...ANY_TIME, doneAt: '2027-01-10T10:00:00.000Z', doneEditedAt: 9 };
    const merged = { ...mine, doneAt: old.doneAt, doneEditedAt: 9 };
    expect(mergeTask(mine, old)).toEqual(merged);
    expect(mergeTask(old, mine)).toEqual(merged);
    expect(readTask(old.id, { ...old, dueOn: undefined, repeatDays: undefined })).toMatchObject(ANY_TIME);
    expect(readTask(old.id, { ...old, dueOn: 'soon' })).toBeNull();
    expect(readTask(old.id, { ...old, repeatDays: 128 })).toBeNull();
  });

  test('moving a task puts it between its new neighbors', async () => {
    for (const title of ['C', 'B', 'A']) await addTask(db, { title: title, subjectId: 'math', ...ANY_TIME }, T0);
    await sync(T0);
    const move = async (title: string, by: 1 | -1) => {
      const position = getMovedPosition(
        (await remote()).sort((a, b) => a.position - b.position),
        (await find(title)).id,
        by,
      );
      if (position === null) return false;
      await editTask(online.api, code, childId, (await find(title)).id, { position }, T0 + 1000);
      await sync(T0 + 2000);
      return true;
    };
    expect(await titles()).toEqual(['A', 'B', 'C']);
    expect(await move('C', -1)).toBe(true);
    expect(await titles()).toEqual(['A', 'C', 'B']);
    await move('A', 1);
    expect(await titles()).toEqual(['C', 'A', 'B']);
    expect(await move('C', -1)).toBe(false);
    expect(await move('B', 1)).toBe(false);
  });
});

describe('online backup', () => {
  test('is sent only when something changed, once a day, and old days are dropped', async () => {
    let sent: string | null = null;
    for (let day = 0; day < KEEP_BACKUPS + 3; day += 1) {
      await addTask(db, { title: `Day ${day}`, subjectId: 'math', ...ANY_TIME }, T0 + day * DAY);
      sent = await syncBackup(online.api, code, db, sent, T0 + day * DAY);
      sent = await syncBackup(online.api, code, db, sent, T0 + day * DAY + 1000);
    }
    const days = await getBackupDays(online.api, childId);
    expect(days).toHaveLength(KEEP_BACKUPS);
    expect(days[0]!.day > days[KEEP_BACKUPS - 1]!.day).toBe(true);

    online.tables.backups = [];
    await syncBackup(online.api, code, db, sent, T0 + 100 * DAY);
    expect(online.tables.backups).toHaveLength(0);
  });

  test('a new device continues as the same child', async () => {
    await addTask(db, { title: 'Read', subjectId: 'reading', ...ANY_TIME }, T0);
    await sync(T0);
    await syncBackup(online.api, code, db, null, T0);

    const next = await newDevice();
    expect(await getChildId(next)).not.toBe(childId);
    const [latest] = await getBackupDays(online.api, childId);
    const result = await getOnlineBackup(online.api, code, childId, latest!.day);
    if (!result.ok) throw new Error(result.reason);
    await restoreBackup(next, result.backup, T0);
    expect(await getChildId(next)).toBe(childId);
    await sync(T0 + 1000, next);
    expect(await titles(next)).toEqual(['Read']);
    expect(online.tables.tasks).toHaveLength(1);
  });
});
