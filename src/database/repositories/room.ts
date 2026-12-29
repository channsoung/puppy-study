import { getCoinBalance } from './rewards';

import type { Database } from '../types';

/** One item in the room. x and y are shares, from 0 to 1, of the room drawing. */
export interface SavedPlacement {
  itemId: string;
  x: number;
  y: number;
  flipped: boolean;
}

export async function getOwnedItems(db: Database): Promise<string[]> {
  const rows = await db.getAllAsync<{ itemId: string }>('SELECT catalog_item_id AS itemId FROM inventory ORDER BY id', []);
  return rows.map(({ itemId }) => itemId);
}

export async function getLayout(db: Database): Promise<(SavedPlacement & { room: string })[]> {
  const rows = await db.getAllAsync<{ room: string; itemId: string; x: number; y: number; flipped: number }>(
    `SELECT layout.room, item.catalog_item_id AS itemId, layout.x, layout.y, layout.flipped
     FROM room_layout AS layout JOIN inventory AS item ON item.id = layout.inventory_id
     ORDER BY item.id`,
    [],
  );
  return rows.map((row) => ({ ...row, flipped: row.flipped === 1 }));
}

/**
 * Replaces one room's layout, or changes nothing if any part fails. An item stands in one place, so
 * something put here is taken out of the room it was in.
 */
export async function saveLayout(db: Database, room: string, placements: readonly SavedPlacement[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM room_layout WHERE room = ?', [room]);
    for (const { itemId, x, y, flipped } of placements) {
      await db.runAsync(
        'DELETE FROM room_layout WHERE inventory_id = (SELECT id FROM inventory WHERE catalog_item_id = ?)',
        [itemId],
      );
      const added = await db.runAsync(
        `INSERT INTO room_layout (inventory_id, room, x, y, flipped)
         SELECT id, ?, ?, ?, ? FROM inventory WHERE catalog_item_id = ?`,
        [room, x, y, flipped ? 1 : 0, itemId],
      );
      if (Number(added.changes) !== 1) throw new Error(`Cannot place "${itemId}", which is not owned.`);
    }
  });
}

export type PurchaseResult = 'bought' | 'owned' | 'short';

/** Takes the coins and adds the item together, or does neither. The balance never goes below zero. */
export async function buyItem(
  db: Database,
  item: { id: string; price: number },
  now: number,
  localDate: string,
): Promise<PurchaseResult> {
  let result: PurchaseResult = 'bought';
  await db.withTransactionAsync(async () => {
    const owned = await db.getFirstAsync('SELECT id FROM inventory WHERE catalog_item_id = ?', [item.id]);
    if (owned) {
      result = 'owned';
      return;
    }
    if ((await getCoinBalance(db)) < item.price) {
      result = 'short';
      return;
    }
    const time = new Date(now).toISOString();
    await db.runAsync('INSERT INTO inventory (catalog_item_id, acquired_at) VALUES (?, ?)', [item.id, time]);
    await db.runAsync(
      `INSERT INTO reward_transactions (type, amount, reference_type, reference_id, local_date, created_at)
       VALUES ('spend', ?, 'catalog_item', ?, ?, ?)`,
      [-item.price, item.id, localDate, time],
    );
  });
  return result;
}
