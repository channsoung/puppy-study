/** One round through a set. Every card leaves the round once the child knows it. */
export interface Practice {
  /** Card IDs. The first one is on screen. */
  queue: readonly number[];
  total: number;
  /** Cards that came back at least once. */
  again: readonly number[];
}

/** Cards still being learned come first. Both groups are mixed, so the order is not learned by heart. */
export function startPractice(
  cards: readonly { id: number; known: boolean }[],
  random: () => number = Math.random,
): Practice {
  const mix = (known: boolean) => {
    const ids = cards.filter((card) => card.known === known).map(({ id }) => id);
    for (let last = ids.length - 1; last > 0; last -= 1) {
      const other = Math.floor(random() * (last + 1));
      [ids[last], ids[other]] = [ids[other]!, ids[last]!];
    }
    return ids;
  };
  return { queue: [...mix(false), ...mix(true)], total: cards.length, again: [] };
}

/** After this many others, a card comes back: soon enough to remember, but not at once. */
const GAP = 3;

export function answer({ queue, total, again }: Practice, knewIt: boolean): Practice {
  const [id, ...rest] = queue;
  if (id === undefined) return { queue, total, again };
  if (knewIt) return { queue: rest, total, again };
  return {
    queue: [...rest.slice(0, GAP), id, ...rest.slice(GAP)],
    total,
    again: again.includes(id) ? again : [...again, id],
  };
}

/** Only the first answer for a card counts, because the second one follows right after seeing it. */
export const isFirstAnswer = ({ queue, again }: Practice) => queue[0] !== undefined && !again.includes(queue[0]);
