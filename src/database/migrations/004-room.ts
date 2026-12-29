/** Positions are saved as a share of the 1194 × 1400 room drawing, which begins at y −200. */
export const room = `
  CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    catalog_item_id TEXT NOT NULL UNIQUE,
    acquired_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  INSERT INTO inventory (catalog_item_id) VALUES ('shelf'), ('desk'), ('chair');

  CREATE TABLE room_layout (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inventory_id INTEGER NOT NULL UNIQUE REFERENCES inventory (id),
    x REAL NOT NULL CHECK (x BETWEEN 0 AND 1),
    y REAL NOT NULL CHECK (y BETWEEN 0 AND 1),
    flipped INTEGER NOT NULL DEFAULT 0 CHECK (flipped IN (0, 1))
  );
  INSERT INTO room_layout (inventory_id, x, y)
    SELECT id, 190 / 1194.0, 492 / 1400.0 FROM inventory WHERE catalog_item_id = 'shelf';
  INSERT INTO room_layout (inventory_id, x, y)
    SELECT id, 872 / 1194.0, 600 / 1400.0 FROM inventory WHERE catalog_item_id = 'desk';
  INSERT INTO room_layout (inventory_id, x, y)
    SELECT id, 850 / 1194.0, 700 / 1400.0 FROM inventory WHERE catalog_item_id = 'chair';
`;
