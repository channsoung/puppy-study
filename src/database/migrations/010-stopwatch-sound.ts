/**
 * A stopwatch is a session that ends when the child stops it. Its target is the study time that was
 * left that day. "study_sound" is an ID from src/modules/sound/studySounds.ts.
 */
export const stopwatchAndSound = `
  ALTER TABLE study_sessions ADD COLUMN open_ended INTEGER NOT NULL DEFAULT 0 CHECK (open_ended IN (0, 1));
  ALTER TABLE app_settings ADD COLUMN study_sound TEXT NOT NULL DEFAULT 'off';
`;
