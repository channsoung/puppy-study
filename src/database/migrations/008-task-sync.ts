/**
 * Lets two devices change the same list. "position" is the order, lowest first. The two times, in
 * milliseconds, say when the words or place last changed, and when it was last ticked. A removed
 * task stays as a marker for a while, so another device cannot bring it back.
 */
export const taskSync = `
  ALTER TABLE tasks ADD COLUMN sync_id TEXT;
  ALTER TABLE tasks ADD COLUMN position REAL NOT NULL DEFAULT 0;
  ALTER TABLE tasks ADD COLUMN edited_at INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE tasks ADD COLUMN done_edited_at INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE tasks ADD COLUMN removed INTEGER NOT NULL DEFAULT 0 CHECK (removed IN (0, 1));

  UPDATE tasks SET
    sync_id = lower(hex(randomblob(16))),
    position = -id,
    edited_at = COALESCE(CAST(strftime('%s', created_at) AS INTEGER) * 1000, 1),
    done_edited_at = COALESCE(CAST(strftime('%s', COALESCE(completed_at, created_at)) AS INTEGER) * 1000, 1);

  CREATE UNIQUE INDEX tasks_sync_id ON tasks (sync_id);
`;
