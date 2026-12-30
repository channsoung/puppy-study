# Database schema

SQLite file: `puppy-study.db`. The schema version is stored in
`PRAGMA user_version`.

## Version 1

| Table | Columns |
| --- | --- |
| `app_profile` (one row) | `id`, `puppy_name`, `onboarded_at`, `created_at` |
| `app_settings` (one row) | `id`, `sound_enabled`, `reduced_motion`, `updated_at` |

## Version 2

| Table | Columns |
| --- | --- |
| `study_subjects` | `id`, `name`, `color`, `icon`, `sort_order`, `archived_at` |
| `study_sessions` | `id`, `subject_id`, `status`, `target_seconds`, `accumulated_seconds`, `started_at`, `last_resumed_at`, `ended_at`, `local_date`, `credited_minutes`, `acknowledged_at` |

- `status` is `running`, `paused`, `completed`, `finished_early`, or
  `discarded` (under one minute).
- A unique index allows only one running or paused session.
- `accumulated_seconds` is the focused time before the current running stretch,
  which began at `last_resumed_at`.
- `local_date` is the calendar day the session started.
- `acknowledged_at` is empty until the child closes the result. Until then, the
  app shows the result again when it opens.

## Version 3

| Table | Change |
| --- | --- |
| `app_settings` | Adds `daily_limit_minutes`, `daily_goal_minutes`, `daily_coin_limit`, `coins_per_ten_minutes` |
| `study_sessions` | Adds `coin_rate`, `rewarded_at` |
| `puppy_progress` (one row) | `id`, `total_xp` |
| `reward_transactions` | `id`, `type`, `amount`, `reference_type`, `reference_id`, `local_date`, `created_at` |
| `user_achievements` | `achievement_id`, `session_id`, `unlocked_at` |

- The coin balance is always the sum of `reward_transactions`. It is never
  stored on its own.
- A unique rule on `type`, `reference_type`, and `reference_id` means one
  session can be paid only once.
- A session ends and is paid in one transaction.

## Version 4

| Table | Columns |
| --- | --- |
| `inventory` | `id`, `catalog_item_id` (unique), `acquired_at` |
| `room_layout` | `id`, `inventory_id` (unique), `x`, `y`, `flipped` |

- `x` and `y` are shares, from 0 to 1, of the whole room drawing, always for
  landscape. Portrait positions are worked out from them.
- There is no `z_index`. Rugs and pictures are always behind, and other items
  are ordered by how low they stand.
- A purchase adds the item and a `spend` ledger entry in one transaction.
- Item names, prices, and drawings are in `src/modules/room/catalog.ts`. Never
  change or reuse an item's ID.

## Version 5

| Table | Change |
| --- | --- |
| `tasks` | `id`, `title`, `subject_id`, `completed_at`, `created_at`, `sync_id`, `position`, `edited_at`, `done_edited_at`, `removed` |
| `app_settings` | Adds `notifications_enabled` |
| `app_profile` | Adds `install_id`, a random ID made on each install |

The Parent PIN is not in the database. Its salted hash is in SecureStore, next to
the `install_id` it belongs to.

## Version 6

| Table | Change |
| --- | --- |
| `app_profile` | Adds `child_id`, `nickname`, `personalized_at`, `coat`, `bandana`, `hat`, `glasses`, `neck`, `wall`, `floor` |
| `study_subjects` | Adds `favorite` |

- `child_id` is a permanent random ID for the child. Backups keep it, unlike
  `install_id`. It is for sync and several children later.
- `personalized_at` is empty until setup is finished. Setting it gives the gift
  in the same transaction, so there is only ever one gift.
- Looks are IDs from `src/modules/look/options.ts`. Never change or reuse one.
- Clothes, wallpapers, and floors that are bought are rows in `inventory`.

## Version 7

| Table | Change |
| --- | --- |
| `room_layout` | Adds `room`: `bedroom` or `garden` |
| `inventory` | Adds a trophy for every badge already earned |

- `inventory_id` is still unique in `room_layout`, so an item is in one room.
- A trophy is the item `trophy-` plus the badge's ID. It is added in the same
  transaction as the badge.
- Whether the garden is open is worked out from the level, and never stored.

## Version 9

| Table | Change |
| --- | --- |
| `tasks` | Adds `due_on` (a date, or empty for any time) and `repeat_days` (one bit for each weekday, 0 for never) |

- A task that repeats is done only on the day in `completed_at`, so nothing is
  reset at midnight. The rules are in `src/modules/activities/when.ts`.

## Version 10

| Table | Change |
| --- | --- |
| `study_sessions` | Adds `open_ended`: 1 for a stopwatch |
| `app_settings` | Adds `study_sound`, an ID from `src/modules/sound/studySounds.ts` |

- A stopwatch's `target_seconds` is the study time that was left that day.
- A parent can lower `credited_minutes`, down to 0. The row stays, because rewards
  refer to it, and nothing already paid changes.

## Version 11

| Table | Columns |
| --- | --- |
| `card_sets` | `id`, `title`, `subject_id`, `created_at` |
| `cards` | `id`, `set_id`, `front`, `back`, `known`, `created_at` |

- `known` is the child's first answer in the last practice. It only decides which
  cards come first. Changing the words of a card sets it back to 0.

## Backups

A backup is a JSON file with every row of every table, plus the schema version.
It leaves out a session in progress and the `install_id`.

To restore, the app rebuilds the tables at the backup's version, adds the rows,
then runs the newer migrations. This happens in one transaction, so a damaged
file changes nothing. Backups from a newer schema are refused.

## Changing the schema

1. Add a file in `src/database/migrations/`, and add it to the end of the list.
2. Never edit a migration that has been installed on a device.
3. Add any new table to `TABLES` in `src/modules/backup/backup.ts`. A test fails
   if one is missing.
4. Add a test that updates existing data.
5. Update this page.

Each migration runs in a transaction, so a failure leaves the old data intact.
