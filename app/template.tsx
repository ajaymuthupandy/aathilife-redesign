'use client';
import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/components/animations/gsap';

let firstLoad = true;

/**
 * Subtle page transition: each client-side navigation fades the new page in.
 * Skipped on the first load so server-rendered content paints immediately.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (firstLoad) {
      firstLoad = false;
      return;
    }
    if (!ref.current || prefersReducedMotion()) return;
    // opacity only: a transform here would break sticky/fixed/pinned descendants
    gsap.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.55, ease: 'power2.out', clearProps: 'opacity,visibility' });
  });
  return <div ref={ref}>{children}</div>;
}
