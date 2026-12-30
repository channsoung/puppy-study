import type { Database } from '../types';

export const MAX_SET_TITLE = 40;
export const MAX_CARD_TEXT = 80;
export const MAX_SETS = 50;
export const MAX_CARDS = 60;

export interface CardText {
  front: string;
  back: string;
}
export interface Card extends CardText {
  id: number;
  known: boolean;
}
export interface SetDraft {
  title: string;
  subjectId: string;
}
export interface CardSet extends SetDraft {
  id: number;
  /** In the order they were made. */
  cards: Card[];
}

/** The newest set comes first. */
export async function getCardSets(db: Database): Promise<CardSet[]> {
  const sets = await db.getAllAsync<Omit<CardSet, 'cards'>>(
    'SELECT id, title, subject_id AS subjectId FROM card_sets ORDER BY id DESC',
    [],
  );
  const cards = await db.getAllAsync<CardText & { id: number; setId: number; known: number }>(
    'SELECT id, set_id AS setId, front, back, known FROM cards ORDER BY id',
    [],
  );
  const bySet = new Map<number, Card[]>(sets.map(({ id }) => [id, []]));
  for (const { id, setId, front, back, known } of cards)
    bySet.get(setId)?.push({ id, front, back, known: known === 1 });
  return sets.map((set) => ({ ...set, cards: bySet.get(set.id) ?? [] }));
}

export async function addSet(db: Database, { title, subjectId }: SetDraft, now: number): Promise<number> {
  const row = await db.getFirstAsync<{ id: number }>(
    `INSERT INTO card_sets (title, subject_id, created_at)
     SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM card_sets) < ? RETURNING id`,
    [title, subjectId, new Date(now).toISOString(), MAX_SETS],
  );
  if (!row) throw new Error('There are too many sets.');
  return row.id;
}

export async function editSet(db: Database, id: number, { title, subjectId }: SetDraft): Promise<void> {
  await db.runAsync('UPDATE card_sets SET title = ?, subject_id = ? WHERE id = ?', [title, subjectId, id]);
}

export async function removeSet(db: Database, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cards WHERE set_id = ?', [id]);
    await db.runAsync('DELETE FROM card_sets WHERE id = ?', [id]);
  });
}

export async function addCard(db: Database, setId: number, { front, back }: CardText, now: number): Promise<void> {
  const result = await db.runAsync(
    `INSERT INTO cards (set_id, front, back, created_at)
     SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM cards WHERE set_id = ?) < ?`,
    [setId, front, back, new Date(now).toISOString(), setId, MAX_CARDS],
  );
  if (Number(result.changes) !== 1) throw new Error('There are too many cards in this set.');
}

/** A card that says something else has to be learned again. */
export async function editCard(db: Database, id: number, { front, back }: CardText): Promise<void> {
  await db.runAsync('UPDATE cards SET known = (known AND front = ? AND back = ?), front = ?, back = ? WHERE id = ?', [
    front,
    back,
    front,
    back,
    id,
  ]);
}

export async function removeCard(db: Database, id: number): Promise<void> {
  await db.runAsync('DELETE FROM cards WHERE id = ?', [id]);
}

export async function setKnown(db: Database, id: number, known: boolean): Promise<void> {
  await db.runAsync('UPDATE cards SET known = ? WHERE id = ?', [known ? 1 : 0, id]);
}
