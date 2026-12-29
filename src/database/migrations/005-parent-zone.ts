export const parentZone = `
  ALTER TABLE app_settings ADD COLUMN notifications_enabled INTEGER NOT NULL DEFAULT 1
    CHECK (notifications_enabled IN (0, 1));
  ALTER TABLE app_profile ADD COLUMN install_id TEXT;
  UPDATE app_profile SET install_id = lower(hex(randomblob(16)));

  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 48),
    subject_id TEXT NOT NULL REFERENCES study_subjects (id),
    completed_at TEXT,
    created_at TEXT NOT NULL
  );
`;
