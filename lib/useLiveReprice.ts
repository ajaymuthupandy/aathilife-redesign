'use client';
import { useEffect, useRef } from 'react';
import { loadLive } from './catalog/client';
import { useCart } from './store';

/** When `active`, refresh cart prices from the live storefront (once per activation). */
export function useLiveReprice(active: boolean) {
  const { ready, lines, reprice } = useCart();
  const done = useRef(false);
  const hasLines = lines.length > 0;
  useEffect(() => {
    if (!active) {
      done.current = false;
      return;
    }
    if (!ready || done.current || !hasLines) return;
    done.current = true;
    const handles = [...new Set(lines.map((l) => l.handle))].slice(0, 20);
    Promise.all(handles.map(loadLive)).then((all) => {
      const updates = all.flatMap((live) => (live ? live.variants.map((v) => ({ variantId: v.id, price: v.price, compareAt: v.compareAt })) : []));
      if (updates.length) reprice(updates);
    });
    // lines intentionally read once per activation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ready, hasLines]);
}
