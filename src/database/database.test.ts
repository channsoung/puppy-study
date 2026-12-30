import { migrate } from './migrate';
import { migrations } from './migrations';
import { finishOnboarding, getProfile, savePuppyName } from './repositories/profile';
import { getOpenSession, getSubjects } from './repositories/sessions';
import { getSettings, saveSettings } from './repositories/settings';
import { createTestDatabase } from './testDatabase';
import type { Database } from './types';

const version = async (db: Database) =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []))?.user_version;

test('a new install gets the latest schema and default values', async () => {
  const db = createTestDatabase();
  await migrate(db);

  expect(await version(db)).toBe(migrations.length);
  expect((await getProfile(db)).puppyName).toBe('Coco');
  expect(await getSettings(db)).toEqual({
    soundEnabled: false,
    reducedMotion: false,
    notificationsEnabled: true,
    studySound: 'off',
  });
});

test('opening the app again keeps saved data', async () => {
  const db = createTestDatabase();
  await migrate(db);
  await saveSettings(db, { soundEnabled: true, reducedMotion: true, notificationsEnabled: false, studySound: 'rain' });
  const before = await getProfile(db);

  await migrate(db);

  expect(await getSettings(db)).toEqual({
    soundEnabled: true,
    reducedMotion: true,
    notificationsEnabled: false,
    studySound: 'rain',
  });
  expect(await getProfile(db)).toEqual(before);
});

test('an update runs only the new migration', async () => {
  const db = createTestDatabase();
  await migrate(db);
  await saveSettings(db, { soundEnabled: true, reducedMotion: false, notificationsEnabled: true, studySound: 'off' });

  await migrate(db, [...migrations, 'CREATE TABLE added_later (id INTEGER PRIMARY KEY)']);

  expect(await version(db)).toBe(migrations.length + 1);
  expect((await getSettings(db)).soundEnabled).toBe(true);
});

test('a failed migration leaves the previous version intact', async () => {
  const db = createTestDatabase();
  await migrate(db);

  const broken = [...migrations, 'CREATE TABLE half_done (id INTEGER); NOT VALID SQL;'];
  await expect(migrate(db, broken)).rejects.toThrow();

  expect(await version(db)).toBe(migrations.length);
  const table = await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'half_done'", []);
  expect(table).toBeNull();
});

test('data from a newer app version is refused, not damaged', async () => {
  const db = createTestDatabase();
  await db.execAsync(`PRAGMA user_version = ${migrations.length + 1}`);
  await expect(migrate(db)).rejects.toThrow('only knows version');
});

test('the puppy name is saved, and onboarding keeps its first date', async () => {
  const db = createTestDatabase();
  await migrate(db);
  expect((await getProfile(db)).onboardedAt).toBeNull();

  await savePuppyName(db, 'Biscuit');
  await finishOnboarding(db, new Date('2027-01-01T08:00:00Z'));
  await finishOnboarding(db, new Date('2027-02-02T08:00:00Z'));

  expect(await getProfile(db)).toMatchObject({ puppyName: 'Biscuit', onboardedAt: '2027-01-01T08:00:00.000Z' });
  await expect(savePuppyName(db, '')).rejects.toThrow();
});

test('updating a Phase 1 install keeps the puppy and adds the timer', async () => {
  const db = createTestDatabase();
  await migrate(db, migrations.slice(0, 1));
  await savePuppyName(db, 'Biscuit');
  await db.runAsync('UPDATE app_settings SET sound_enabled = 1, reduced_motion = 1', []);

  await migrate(db);

  expect((await getProfile(db)).puppyName).toBe('Biscuit');
  expect(await getSettings(db)).toEqual({
    soundEnabled: true,
    reducedMotion: true,
    notificationsEnabled: true,
    studySound: 'off',
  });
  expect(await getSubjects(db)).toHaveLength(5);
  expect(await getOpenSession(db)).toBeNull();
});
