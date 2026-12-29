export const focusSessions = `
  CREATE TABLE study_subjects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    archived_at TEXT
  );
  INSERT INTO study_subjects (id, name, color, icon, sort_order) VALUES
    ('reading', 'Reading', 'peach', 'book', 1),
    ('math', 'Math', 'blue', 'math', 2),
    ('writing', 'Writing', 'sage', 'pencil', 3),
    ('homework', 'Homework', 'lavender', 'page', 4),
    ('other', 'Other', 'yellow', 'star', 5);

  CREATE TABLE study_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id TEXT NOT NULL REFERENCES study_subjects (id),
    status TEXT NOT NULL CHECK (status IN ('running', 'paused', 'completed', 'finished_early', 'discarded')),
    target_seconds INTEGER NOT NULL CHECK (target_seconds > 0),
    accumulated_seconds REAL NOT NULL DEFAULT 0 CHECK (accumulated_seconds BETWEEN 0 AND target_seconds),
    started_at TEXT NOT NULL,
    last_resumed_at TEXT,
    ended_at TEXT,
    local_date TEXT NOT NULL,
    credited_minutes INTEGER NOT NULL DEFAULT 0 CHECK (credited_minutes >= 0),
    acknowledged_at TEXT,
    CHECK ((status = 'running') = (last_resumed_at IS NOT NULL)),
    CHECK ((status IN ('running', 'paused')) = (ended_at IS NULL))
  );
  CREATE UNIQUE INDEX one_active_session ON study_sessions ((1)) WHERE status IN ('running', 'paused');
  CREATE INDEX study_sessions_by_date ON study_sessions (local_date);
`;
