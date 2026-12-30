/** "known" is whether the child knew the card the last time it came up first in a practice. */
export const flashcards = `
  CREATE TABLE card_sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 40),
    subject_id TEXT NOT NULL REFERENCES study_subjects (id),
    created_at TEXT NOT NULL
  );
  CREATE TABLE cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    set_id INTEGER NOT NULL REFERENCES card_sets (id),
    front TEXT NOT NULL CHECK (length(front) BETWEEN 1 AND 80),
    back TEXT NOT NULL CHECK (length(back) BETWEEN 1 AND 80),
    known INTEGER NOT NULL DEFAULT 0 CHECK (known IN (0, 1)),
    created_at TEXT NOT NULL
  );
  CREATE INDEX cards_by_set ON cards (set_id);
`;
