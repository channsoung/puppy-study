import { SyncError, type Problem } from './api';

export const PROBLEMS: Record<Problem, string> = {
  offline: "There's no connection, or the online storage is paused. It will try again by itself.",
  paused: 'The online storage is paused. Sign in at supabase.com, open the project, and choose Resume project.',
  'signed-out': 'Please sign in again.',
  'wrong-password': "That email and password didn't match.",
  'not-ready': 'The online storage is not set up yet. Run supabase/schema.sql in the project first.',
  failed: "That didn't work. Please try again.",
};

export const explain = (error: unknown) => PROBLEMS[error instanceof SyncError ? error.problem : 'failed'];
