import { useEffect, useRef, useState } from 'react';

import type { CatalogItem } from '../catalog';

export const NAP_MS = 12_000;

/** What is switched on, and where Coco naps. It starts fresh each time the room opens. */
export function useRoomPlay() {
  const [lit, setLit] = useState<readonly string[]>([]);
  const [napIn, setNapIn] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  useEffect(() => clear, []);

  const wake = () => {
    clear();
    setNapIn(null);
  };

  const use = (item: CatalogItem) => {
    if (item.glow) {
      setLit((on) => (on.includes(item.id) ? on.filter((id) => id !== item.id) : [...on, item.id]));
    }
    if (item.NapFront) {
      const sleeping = napIn === item.id;
      wake();
      if (sleeping) return;
      setNapIn(item.id);
      timer.current = setTimeout(() => setNapIn(null), NAP_MS);
    }
  };

  return { lit, napIn, use, wake };
}
