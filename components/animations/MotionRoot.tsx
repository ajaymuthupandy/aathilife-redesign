'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { markMotionReady, refreshSoon } from './gsap';

/**
 * Keeps ScrollTrigger measurements correct as the page changes: after route
 * changes, font/image loads and any large height change of <main>.
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    // Runs after every scoped reveal's layout effect has set its start state, so
    // releasing the CSS pre-hide can never flash content (and pages without a
    // <Reveal> boundary never stay hidden).
    markMotionReady();
    refreshSoon(300);
  }, [pathname]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    let last = main.offsetHeight;
    const ro = new ResizeObserver(() => {
      const h = main.offsetHeight;
      if (Math.abs(h - last) > 40) {
        last = h;
        refreshSoon(200);
      }
    });
    ro.observe(main);
    // (ScrollTrigger already refreshes itself on window load)
    document.fonts?.ready.then(() => refreshSoon(50));
    return () => ro.disconnect();
  }, []);

  return null;
}
