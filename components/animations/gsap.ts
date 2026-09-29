'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
gsap.defaults({ ease: 'power3.out', duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Shared breakpoints for gsap.matchMedia(). Desktop = the lg layout (≥1024px),
 * where pinned and horizontal sections run. Motion is removed entirely for
 * users who prefer reduced motion.
 */
export const MQ = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;
export type MQKey = keyof typeof MQ;

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;

/** Premium, restrained easing vocabulary. */
export const EASE = {
  out: 'power3.out',
  soft: 'power2.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
} as const;

/**
 * Scrub smoothing (seconds the animation takes to catch up with the scrollbar).
 * Native scrolling is not hijacked, so a small scrub is what turns discrete wheel
 * steps into fluid motion; larger values start to feel detached from the scroll.
 *   story — sticky scroll stories and the horizontal track
 *   drift — parallax / drift layers; hides the frame the main thread trails the
 *           compositor's scroll by, without a visible delay
 */
export const SCRUB = { story: 0.6, drift: 0.4 } as const;

let refreshTimer: number | undefined;
/** Debounced ScrollTrigger.refresh — call after async content changes layout. */
export function refreshSoon(delay = 120) {
  if (typeof window === 'undefined') return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    // sections may re-create triggers when data lands: re-order by document position first
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, delay);
}

/** Tell the CSS pre-hide rules that GSAP now owns reveal states (see globals.css). */
export function markMotionReady() {
  if (typeof document !== 'undefined') document.documentElement.classList.add('motion-ready');
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
