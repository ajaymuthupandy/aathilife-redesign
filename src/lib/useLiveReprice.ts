import { useEffect, useRef } from 'react';
import { loadLive } from './catalog';
import { useCart } from './store';

/** When `active`, refresh cart prices from the live storefront (once per open). */
export function useLiveReprice(active: boolean) {
  const cart = useCart();
  const done = useRef(false);
  useEffect(() => {
    if (!active) {
      done.current = false;
      return;
    }
    if (done.current || !cart.lines.length) return;
    done.current = true;
    const handles = [...new Set(cart.lines.map((l) => l.handle))].slice(0, 20);
    Promise.all(handles.map(loadLive)).then((all) => {
      const updates = all.flatMap((live) => (live ? live.variants.map((v) => ({ variantId: v.id, price: v.price, compareAt: v.compareAt })) : []));
      if (updates.length) cart.reprice(updates);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}
