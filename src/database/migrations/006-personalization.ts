/** Looks are saved by ID. The app falls back to the first choice for an ID it does not know. */
export const personalization = `
  ALTER TABLE app_profile ADD COLUMN child_id TEXT;
  UPDATE app_profile SET child_id = lower(hex(randomblob(16)));
  ALTER TABLE app_profile ADD COLUMN nickname TEXT;
  ALTER TABLE app_profile ADD COLUMN personalized_at TEXT;

  ALTER TABLE app_profile ADD COLUMN coat TEXT NOT NULL DEFAULT 'orange';
  ALTER TABLE app_profile ADD COLUMN bandana TEXT NOT NULL DEFAULT 'blue';
  ALTER TABLE app_profile ADD COLUMN hat TEXT;
  ALTER TABLE app_profile ADD COLUMN glasses TEXT;
  ALTER TABLE app_profile ADD COLUMN neck TEXT;
  ALTER TABLE app_profile ADD COLUMN wall TEXT NOT NULL DEFAULT 'wall-blue';
  ALTER TABLE app_profile ADD COLUMN floor TEXT NOT NULL DEFAULT 'floor-oak';

  ALTER TABLE study_subjects ADD COLUMN favorite INTEGER NOT NULL DEFAULT 0 CHECK (favorite IN (0, 1));
`;
