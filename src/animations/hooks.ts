/**
 * Reusable GSAP hooks. Every hook scopes its work in gsap.context() /
 * gsap.matchMedia() so tweens, ScrollTriggers and SplitText instances are
 * reverted when the component unmounts (no leaks across route changes).
 *
 * Markup contract (so pages stay declarative):
 *   data-reveal            fade/slide up when entering the viewport (batched)
 *   data-reveal-text       line-by-line masked text reveal (SplitText)
 *   data-reveal-image      clip-path unveil + settle scale on the <img> inside
 *   data-parallax="0.12"   scroll-linked vertical drift (fraction of height)
 *   data-stagger           children stagger in as a group
 */
import { useLayoutEffect, useEffect, type DependencyList, type RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText, MQ, EASE } from './gsap';

/** Elements that are actually rendered (skips display:none alternates, e.g. mobile-only layouts on desktop). */
const rendered = <T extends Element>(els: T[]) => els.filter((el) => el.getClientRects().length > 0);

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type Ctx = gsap.Context;
type MatchFn = (ctx: gsap.Conditions) => void | (() => void);

/** Base hook: run GSAP code in a scoped context, reverted on unmount/deps change. */
export function useGsap(scope: RefObject<HTMLElement>, fn: (ctx: Ctx) => void | (() => void), deps: DependencyList = []) {
  useIsoLayoutEffect(() => {
    if (!scope.current) return;
    const ctx = gsap.context((self) => fn(self), scope.current);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Responsive variant: `setups` keyed by MQ name (desktop/mobile/motion/reduce). */
export function useGsapMatch(scope: RefObject<HTMLElement>, setups: Partial<Record<keyof typeof MQ, MatchFn>>, deps: DependencyList = []) {
  useIsoLayoutEffect(() => {
    if (!scope.current) return;
    const mm = gsap.matchMedia(scope.current);
    (Object.keys(setups) as (keyof typeof MQ)[]).forEach((k) => mm.add(MQ[k], setups[k] as MatchFn));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Batched fade-up for [data-reveal] and [data-stagger] children — a handful of triggers, not hundreds. */
export function useScrollReveal(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  useGsapMatch(
    scope,
    {
      motion: () => {
        const root = scope.current!;
        const singles = rendered(gsap.utils.toArray<HTMLElement>('[data-reveal]', root));
        if (singles.length) {
          gsap.set(singles, { autoAlpha: 0, y: 36 });
          ScrollTrigger.batch(singles, {
            start: 'top 88%',
            once: true,
            onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: EASE.out, stagger: 0.09, overwrite: true }),
          });
        }
        rendered(gsap.utils.toArray<HTMLElement>('[data-stagger]', root)).forEach((group) => {
          const kids = Array.from(group.children) as HTMLElement[];
          if (!kids.length) return;
          gsap.set(kids, { autoAlpha: 0, y: 40 });
          ScrollTrigger.batch(kids, {
            start: 'top 92%',
            once: true,
            onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out, stagger: 0.07, overwrite: true }),
          });
        });
      },
    },
    deps,
  );
}

/** Masked line reveal for headings marked [data-reveal-text]. */
export function useTextReveal(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  useGsapMatch(
    scope,
    {
      motion: () => {
        const splits: SplitText[] = [];
        rendered(gsap.utils.toArray<HTMLElement>('[data-reveal-text]', scope.current!)).forEach((el) => {
          const immediate = el.dataset.revealText === 'now';
          const split = SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.25,
                ease: EASE.expo,
                stagger: 0.09,
                delay: immediate ? 0.15 : 0,
                // note: the key must be absent (not undefined) for immediate reveals
                ...(immediate ? {} : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
              }),
          });
          splits.push(split);
        });
        return () => splits.forEach((s) => s.revert());
      },
    },
    deps,
  );
}

/** Clip-path unveil for [data-reveal-image] wrappers (image settles from a slight scale). */
export function useImageReveal(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  useGsapMatch(
    scope,
    {
      motion: () => {
        rendered(gsap.utils.toArray<HTMLElement>('[data-reveal-image]', scope.current!)).forEach((wrap) => {
          const img = wrap.querySelector('img');
          const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 85%', once: true } });
          tl.fromTo(wrap, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE.inOut });
          if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: EASE.out }, 0);
        });
      },
    },
    deps,
  );
}

/** Scroll-linked drift for [data-parallax] (value = fraction of own height). Desktop gets the full amount. */
export function useParallax(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  const setup = (factor: number) => () => {
    rendered(gsap.utils.toArray<HTMLElement>('[data-parallax]', scope.current!)).forEach((el) => {
      const amt = parseFloat(el.dataset.parallax || '0.12') * factor;
      gsap.fromTo(
        el,
        { yPercent: -amt / 2 },
        { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });
  };
  useGsapMatch(scope, { desktop: setup(100), mobile: setup(55) }, deps);
}

/** Convenience: all declarative reveals for a page/section. */
export function useReveals(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  useScrollReveal(scope, deps);
  useTextReveal(scope, deps);
  useImageReveal(scope, deps);
  useParallax(scope, deps);
}

/**
 * Pinned story: pins `pin` for the length of `trigger`, driving `build(tl)`
 * with scrub. Desktop only by default — small screens get a stacked layout.
 */
export function usePinnedSection(
  scope: RefObject<HTMLElement>,
  opts: { trigger: string; pin: string; end?: string; build: (tl: gsap.core.Timeline) => void; mobile?: MatchFn },
  deps: DependencyList = [],
) {
  useGsapMatch(
    scope,
    {
      desktop: () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: opts.trigger, start: 'top top', end: opts.end || 'bottom bottom', pin: opts.pin, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true },
        });
        opts.build(tl);
      },
      ...(opts.mobile ? { mobile: opts.mobile } : {}),
    },
    deps,
  );
}

/**
 * Pinned horizontal scroll: vertical scrolling translates `track` sideways.
 * Desktop only — on touch screens the track is a native, snap-aligned scroller.
 */
export function useHorizontalScroll(scope: RefObject<HTMLElement>, opts: { section: string; track: string; onProgress?: (p: number) => void }, deps: DependencyList = []) {
  useGsapMatch(
    scope,
    {
      desktop: () => {
        const root = scope.current!;
        // the section may be the scope element itself (querySelector only searches descendants)
        const section = root.matches(opts.section) ? root : root.querySelector<HTMLElement>(opts.section)!;
        const track = scope.current!.querySelector<HTMLElement>(opts.track)!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track).paddingLeft || '0'));
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (st) => opts.onProgress?.(st.progress),
          },
        });
        // cards gently scale/settle as they travel through the viewport
        gsap.utils.toArray<HTMLElement>('[data-h-card] img', track).forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.16, xPercent: 6 },
            { scale: 1, xPercent: -6, ease: 'none', scrollTrigger: { trigger: img.closest('[data-h-card]'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } },
          );
        });
      },
    },
    deps,
  );
}
