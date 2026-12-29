export const rewards = `
  ALTER TABLE app_settings ADD COLUMN daily_limit_minutes INTEGER NOT NULL DEFAULT 60
    CHECK (daily_limit_minutes BETWEEN 15 AND 180);
  ALTER TABLE app_settings ADD COLUMN daily_goal_minutes INTEGER NOT NULL DEFAULT 30
    CHECK (daily_goal_minutes BETWEEN 10 AND 90);
  ALTER TABLE app_settings ADD COLUMN daily_coin_limit INTEGER NOT NULL DEFAULT 20
    CHECK (daily_coin_limit BETWEEN 5 AND 60);
  ALTER TABLE app_settings ADD COLUMN coins_per_ten_minutes INTEGER NOT NULL DEFAULT 2
    CHECK (coins_per_ten_minutes BETWEEN 1 AND 5);

  ALTER TABLE study_sessions ADD COLUMN coin_rate INTEGER;
  ALTER TABLE study_sessions ADD COLUMN rewarded_at TEXT;

  CREATE TABLE puppy_progress (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0)
  );
  INSERT INTO puppy_progress (id) VALUES (1);

  CREATE TABLE reward_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('earn', 'spend')),
    amount INTEGER NOT NULL,
    reference_type TEXT NOT NULL,
    reference_id TEXT NOT NULL,
    local_date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    CHECK ((type = 'earn' AND amount > 0) OR (type = 'spend' AND amount < 0)),
    UNIQUE (type, reference_type, reference_id)
  );
  CREATE INDEX reward_transactions_by_date ON reward_transactions (local_date);

  CREATE TABLE user_achievements (
    achievement_id TEXT PRIMARY KEY,
    session_id INTEGER REFERENCES study_sessions (id),
    unlocked_at TEXT NOT NULL
  );
`;
