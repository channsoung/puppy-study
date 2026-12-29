export const initial = `
  CREATE TABLE app_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    puppy_name TEXT NOT NULL DEFAULT 'Coco' CHECK (length(puppy_name) BETWEEN 1 AND 12),
    onboarded_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  INSERT INTO app_profile (id) VALUES (1);

  CREATE TABLE app_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    sound_enabled INTEGER NOT NULL DEFAULT 0 CHECK (sound_enabled IN (0, 1)),
    reduced_motion INTEGER NOT NULL DEFAULT 0 CHECK (reduced_motion IN (0, 1)),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  INSERT INTO app_settings (id) VALUES (1);
`;
