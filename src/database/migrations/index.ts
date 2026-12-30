import { initial } from './001-initial';
import { focusSessions } from './002-focus-sessions';
import { rewards } from './003-rewards';
import { room } from './004-room';
import { parentZone } from './005-parent-zone';
import { personalization } from './006-personalization';
import { rooms } from './007-rooms';
import { taskSync } from './008-task-sync';
import { taskDays } from './009-task-days';
import { stopwatchAndSound } from './010-stopwatch-sound';
import { flashcards } from './011-flashcards';

/**
 * Ordered list of schema changes. The position in this list is the schema version.
 * Never edit or reorder a migration that has been installed on a device: add a new one.
 */
export const migrations: readonly string[] = [
  initial,
  focusSessions,
  rewards,
  room,
  parentZone,
  personalization,
  rooms,
  taskSync,
  taskDays,
  stopwatchAndSound,
  flashcards,
];
