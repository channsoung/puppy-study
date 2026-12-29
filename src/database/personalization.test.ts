import { migrate } from './migrate';
import { getLook, saveLook } from './repositories/look';
import { finishPersonalizing, getProfile, saveNickname } from './repositories/profile';
import { getOwnedItems } from './repositories/room';
import { getSubjects, saveFavorites } from './repositories/sessions';
import { createTestDatabase } from './testDatabase';
import type { Database } from './types';

let db: Database;
beforeEach(async () => {
  db = createTestDatabase();
  await migrate(db);
});

test('Coco and the room look the same as before until something is chosen', async () => {
  expect(await getLook(db)).toEqual({
    coat: 'orange', bandana: 'blue', hat: null, glasses: null, neck: null, wall: 'wall-blue', floor: 'floor-oak',
  });
  expect(await getProfile(db)).toMatchObject({ nickname: null, personalizedAt: null });
});

test('the gift is given once, even if setup is finished again', async () => {
  expect(await finishPersonalizing(db, 'teddy', 1000)).toBe(true);
  expect(await finishPersonalizing(db, 'robot', 2000)).toBe(false);
  const owned = await getOwnedItems(db);
  expect(owned).toContain('teddy');
  expect(owned).not.toContain('robot');
});

test('something that was not bought cannot be worn', async () => {
  const look = await getLook(db);
  await expect(saveLook(db, { ...look, hat: 'hat-party' }, ['hat-party'])).rejects.toThrow('not owned');
  expect((await getLook(db)).hat).toBeNull();
});

test('favorite subjects come first and can be cleared', async () => {
  const before = (await getSubjects(db)).map(({ id }) => id);
  const last = before.at(-1)!;
  await saveFavorites(db, [last]);
  expect((await getSubjects(db))[0]).toMatchObject({ id: last, favorite: true });
  await saveFavorites(db, []);
  expect((await getSubjects(db)).map(({ id }) => id)).toEqual(before);
});

test('every child gets a different permanent ID, and a nickname can be removed', async () => {
  const other = createTestDatabase();
  await migrate(other);
  const id = (from: Database) => from.getFirstAsync<{ child_id: string }>('SELECT child_id FROM app_profile', []);
  expect((await id(db))?.child_id).toMatch(/^[0-9a-f]{32}$/);
  expect(await id(db)).not.toEqual(await id(other));
  await saveNickname(db, 'Star');
  expect((await getProfile(db)).nickname).toBe('Star');
  await saveNickname(db, null);
  expect((await getProfile(db)).nickname).toBeNull();
});
