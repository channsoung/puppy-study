/**
 * Everything placed so far is in the bedroom. An item can still stand in only one place.
 * Badges earned before trophies existed get their trophy now.
 */
export const rooms = `
  ALTER TABLE room_layout ADD COLUMN room TEXT NOT NULL DEFAULT 'bedroom';

  INSERT OR IGNORE INTO inventory (catalog_item_id, acquired_at)
    SELECT 'trophy-' || achievement_id, unlocked_at FROM user_achievements ORDER BY unlocked_at, achievement_id;
`;
