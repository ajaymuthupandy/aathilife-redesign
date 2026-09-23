import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'power3.out', duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

/** Shared breakpoints for gsap.matchMedia(). Motion is removed entirely for reduced-motion users. */
export const MQ = {
  desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 899.98px) and (prefers-reduced-motion: no-preference)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;

/** Premium, restrained easing vocabulary. */
export const EASE = {
  out: 'power3.out',
  soft: 'power2.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
} as const;

let refreshTimer: number | undefined;
/** Debounced ScrollTrigger.refresh — call after async content changes layout. */
export function refreshSoon(delay = 120) {
  window.clearTimeout(refreshTimer);
  // re-order by document position first: sections re-create triggers when async data lands
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, delay);
}

export { gsap, ScrollTrigger, SplitText };
