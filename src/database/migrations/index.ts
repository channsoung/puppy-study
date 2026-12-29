import { initial } from './001-initial';
import { focusSessions } from './002-focus-sessions';

/**
 * Ordered list of schema changes. The position in this list is the schema version.
 * Never edit or reorder a migration that has been installed on a device: add a new one.
 */
export const migrations: readonly string[] = [initial, focusSessions];
