'use client';
import { useRef, type ReactNode } from 'react';
import { useMotion, useReveals } from '@/components/animations/hooks';
import { gsap, SCRUB } from '@/components/animations/gsap';

/** The hero's scroll-away range, shared by its image and text. */
const heroScroll = { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: SCRUB.drift };

/**
 * Reveal boundary + scroll-linked hero depth for editorial pages (About, Yoga).
 * `[data-hero]` is the hero section; `[data-hero-img]` drifts/settles and
 * `[data-hero-text]` rises and fades as it scrolls away.
 */
export function PageMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useMotion(ref, {
    motion: () => {
      gsap.fromTo('[data-hero-img] img', { scale: 1.14, yPercent: -3 }, { scale: 1, yPercent: 5, ease: 'none', scrollTrigger: { ...heroScroll } });
    },
    desktop: () => {
      gsap.fromTo('[data-hero-text]', { y: 0, autoAlpha: 1 }, { y: -80, autoAlpha: 0.2, ease: 'none', immediateRender: false, scrollTrigger: { ...heroScroll } });
    },
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
