import type { Look } from '@/database/repositories/look';
import { BANDANAS, COATS, FLOORS, WALLS, WEARABLES, type WearSlot } from '@/modules/look/options';
import { ACHIEVEMENTS } from '@/modules/rewards/achievements';
import { CATALOG } from '@/modules/room/catalog';

/** One tile in Collection. "earn" is how to get something that is never for sale. Each kind is drawn and used differently. */
export type ShopItem = { id: string; name: string; price: number | null; earn?: string } & (
  { kind: 'item' } | { kind: 'wear'; slot: WearSlot } | { kind: 'coat' | 'bandana' | 'wall' | 'floor' }
);

const things = (theme: (typeof CATALOG)[number]['theme']): ShopItem[] =>
  CATALOG.filter((item) => item.theme === theme).map(({ id, name, price }) => ({ kind: 'item', id, name, price }));

export const SHOP_TABS: readonly { id: string; label: string; items: readonly ShopItem[] }[] = [
  { id: 'basics', label: 'Basics', items: things('basics') },
  { id: 'cozy', label: 'Cozy', items: things('cozy') },
  { id: 'garden', label: 'Garden', items: things('garden') },
  { id: 'space', label: 'Space', items: things('space') },
  { id: 'ocean', label: 'Ocean', items: things('ocean') },
  { id: 'bakery', label: 'Bakery', items: things('bakery') },
  { id: 'music', label: 'Music', items: things('music') },
  {
    id: 'trophies',
    label: 'Trophies',
    items: things('trophies').map((item) => ({
      ...item,
      earn: ACHIEVEMENTS.find(({ id }) => item.id === `trophy-${id}`)?.how,
    })),
  },
  {
    id: 'wear',
    label: 'For Coco',
    items: [
      ...WEARABLES.map((item) => ({ kind: 'wear' as const, ...item })),
      ...COATS.map(({ id, name }) => ({ kind: 'coat' as const, id: `coat-${id}`, name, price: null })),
      ...BANDANAS.map(({ id, name }) => ({
        kind: 'bandana' as const,
        id: `bandana-${id}`,
        name: `${name} bandana`,
        price: null,
      })),
    ],
  },
  {
    id: 'styles',
    label: 'Walls and floors',
    items: [
      ...WALLS.map(({ id, name, price }) => ({ kind: 'wall' as const, id, name, price })),
      ...FLOORS.map(({ id, name, price }) => ({ kind: 'floor' as const, id, name, price })),
    ],
  },
];

const ALL = SHOP_TABS.flatMap(({ items }) => items);

export const isOwned = ({ id, price, earn }: ShopItem, owned: readonly string[]) =>
  (price === null && earn === undefined) || owned.includes(id);

/** Null for things that are free or unknown, which cannot be bought. */
export const findPrice = (id: string) => ALL.find((item) => item.id === id)?.price ?? null;

/** One is free, the first time a child makes the app theirs. */
export const GIFTS = ['teddy', 'sunflower', 'robot'] as const;

/** The look with this put on or used. Things for the room itself do not change it. */
export function tryOn(look: Look, item: ShopItem): Look {
  switch (item.kind) {
    case 'item':
      return look;
    case 'wear':
      return { ...look, [item.slot]: item.id };
    case 'coat':
      return { ...look, coat: item.id.replace('coat-', '') };
    case 'bandana':
      // A scarf or bow tie would hide it.
      return { ...look, bandana: item.id.replace('bandana-', ''), neck: null };
    case 'wall':
    case 'floor':
      return { ...look, [item.kind]: item.id };
  }
}

/** True when trying it would change nothing, because it is already on. */
export const isInUse = (look: Look, item: ShopItem) =>
  item.kind !== 'item' && JSON.stringify(tryOn(look, item)) === JSON.stringify(look);
