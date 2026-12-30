/**
 * A task can wait for a day, or come back on some weekdays. "repeat_days" has one bit for each
 * weekday: 1 is Sunday, 2 is Monday, up to 64 for Saturday. Zero does not repeat. A task that
 * repeats is done only on the day it was ticked, so nothing has to be reset at midnight.
 */
export const taskDays = `
  ALTER TABLE tasks ADD COLUMN due_on TEXT;
  ALTER TABLE tasks ADD COLUMN repeat_days INTEGER NOT NULL DEFAULT 0 CHECK (repeat_days BETWEEN 0 AND 127);
`;
