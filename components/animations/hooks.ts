'use client';
/**
 * Reusable GSAP hooks built on useGSAP (@gsap/react). Every hook scopes its
 * work to a component ref inside gsap.context()/gsap.matchMedia(), so tweens,
 * ScrollTriggers and SplitText instances are reverted on unmount and when
 * dependencies change — no leaks or duplicate triggers across navigations.
 *
 * Markup contract (so Server Components stay declarative):
 *   data-reveal            fade/slide up when entering the viewport (batched)
 *   data-stagger           children stagger in as a group
 *   data-reveal-text       masked line-by-line heading reveal (SplitText); ="now" plays immediately
 *   data-reveal-image      clip-path unveil + settle scale on the <img> inside
 *   data-parallax="0.12"   scroll-linked vertical drift (fraction of height)
 */
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP, MQ, EASE, SCRUB, markMotionReady, type MQKey } from './gsap';

type MatchFn = (ctx: gsap.Conditions) => void | (() => void);
export type MotionSetups = Partial<Record<MQKey, MatchFn>>;

/** Elements that are actually rendered (skips display:none alternates, e.g. mobile-only layouts on desktop). */
const rendered = <T extends Element>(els: T[]) => els.filter((el) => el.getClientRects().length > 0);

/** Responsive GSAP setup keyed by breakpoint; reverted and rebuilt when `deps` change. */
export function useMotion(scope: RefObject<HTMLElement | null>, setups: MotionSetups, deps: unknown[] = []) {
  useGSAP(
    () => {
      if (!scope.current) return;
      const mm = gsap.matchMedia(scope.current);
      (Object.keys(setups) as MQKey[]).forEach((k) => mm.add(MQ[k], setups[k] as MatchFn));
      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );
}

/**
 * Fade/slide targets up. Anything already on screen when the page loads plays
 * immediately (so above-the-fold copy and CTAs never wait for a scroll); the
 * rest is batched onto a handful of ScrollTriggers.
 */
function revealSet(els: HTMLElement[], from: gsap.TweenVars, to: gsap.TweenVars, start: string) {
  if (!els.length) return;
  // read every position before the first write: measuring after gsap.set would force a
  // layout per element and see the offset start state instead of the resting position
  const fold = window.innerHeight;
  const vw = window.innerWidth;
  const now: HTMLElement[] = [];
  const later: HTMLElement[] = [];
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    // cards parked beyond the edge of a horizontal rail are simply shown: animating
    // them costs frames nobody sees and drags the stagger out
    if (r.right <= 0 || r.left >= vw) return;
    (r.top < fold ? now : later).push(el);
  });
  if (!now.length && !later.length) return;
  gsap.set([...now, ...later], from);
  if (now.length) gsap.to(now, { ...to, delay: 0.2 });
  if (later.length) ScrollTrigger.batch(later, { start, once: true, onEnter: (batch) => gsap.to(batch, { ...to, overwrite: true }) });
}

function scrollReveal(root: HTMLElement) {
  const singles = rendered(gsap.utils.toArray<HTMLElement>('[data-reveal]', root));
  revealSet(singles, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: EASE.out, stagger: 0.09 }, 'top 88%');
  rendered(gsap.utils.toArray<HTMLElement>('[data-stagger]', root)).forEach((group) => {
    revealSet(Array.from(group.children) as HTMLElement[], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out, stagger: 0.07 }, 'top 92%');
  });
}

function textReveal(root: HTMLElement) {
  const splits: SplitText[] = [];
  rendered(gsap.utils.toArray<HTMLElement>('[data-reveal-text]', root)).forEach((el) => {
    const immediate = el.dataset.revealText === 'now';
    splits.push(
      SplitText.create(el, {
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
            // the key must be absent (not undefined) for immediate reveals
            ...(immediate ? {} : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
          }),
      }),
    );
  });
  return () => splits.forEach((s) => s.revert());
}

function imageReveal(root: HTMLElement) {
  rendered(gsap.utils.toArray<HTMLElement>('[data-reveal-image]', root)).forEach((wrap) => {
    const img = wrap.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 85%', once: true } });
    // clearProps: once open, the wrapper's own overflow/radius clip it — no mask left to composite on every scroll
    tl.fromTo(wrap, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE.inOut, clearProps: 'clipPath' });
    if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: EASE.out }, 0);
  });
}

function parallax(root: HTMLElement, factor: number) {
  rendered(gsap.utils.toArray<HTMLElement>('[data-parallax]', root)).forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '0.12') * factor;
    gsap.fromTo(
      el,
      { yPercent: -amt / 2 },
      { yPercent: amt / 2, ease: 'none', force3D: true, scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: SCRUB.drift } },
    );
  });
}

/** All declarative reveals (see markup contract) for everything inside `scope`. */
export function useReveals(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useMotion(
    scope,
    {
      motion: () => {
        const root = scope.current!;
        scrollReveal(root);
        const undoText = textReveal(root);
        imageReveal(root);
        markMotionReady();
        return undoText;
      },
      desktop: () => parallax(scope.current!, 100),
      mobile: () => parallax(scope.current!, 55),
      reduce: () => markMotionReady(),
    },
    deps,
  );
}

/**
 * Scroll distance (px) over which a `position: sticky; top: 0` stage stays stuck
 * inside its taller holder.
 *
 * Pinned stories use CSS sticky rather than ScrollTrigger's `pin`: pinning swaps
 * the section between `position: fixed` and in-flow on enter/leave, and every
 * swap is recorded as a full-viewport layout shift (CLS ≈ 1 per pin). Sticky
 * offsets are not layout shifts, need no pin-spacer and never jump.
 */
export const stickyDistance = (holder: HTMLElement, stage: HTMLElement) => Math.max(1, holder.offsetHeight - stage.offsetHeight);

/**
 * Sticky story: `holder` is a tall element whose child `stage` is sticky at the
 * top; scrolling through it scrubs `build(tl)`. The holder's height (set in CSS)
 * decides how long the story lasts. Desktop only — small screens get a stacked layout.
 */
export function usePinnedSection(
  scope: RefObject<HTMLElement | null>,
  opts: { holder: string; stage: string; build: (tl: gsap.core.Timeline) => void },
  deps: unknown[] = [],
) {
  useMotion(
    scope,
    {
      desktop: () => {
        const holder = scope.current!.querySelector<HTMLElement>(opts.holder);
        const stage = holder?.querySelector<HTMLElement>(opts.stage);
        if (!holder || !stage) return;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: holder, start: 'top top', end: () => `+=${stickyDistance(holder, stage)}`, scrub: SCRUB.story, invalidateOnRefresh: true },
        });
        opts.build(tl);
      },
    },
    deps,
  );
}

/**
 * Sticky horizontal scroll: vertical scrolling translates `track` sideways while
 * the section (sticky inside its parent) holds still. The parent's height is set
 * here from the track width. Desktop only — on touch screens the track is a
 * native, snap-aligned scroller.
 */
export function useHorizontalScroll(scope: RefObject<HTMLElement | null>, opts: { track: string; onProgress?: (p: number) => void }, deps: unknown[] = []) {
  useMotion(
    scope,
    {
      desktop: () => {
        const section = scope.current!;
        const holder = section.parentElement;
        const track = section.querySelector<HTMLElement>(opts.track);
        if (!track || !holder) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track).paddingLeft || '0'));
        const size = () => gsap.set(holder, { height: section.offsetHeight + distance() });
        size();
        ScrollTrigger.addEventListener('refreshInit', size);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: holder,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: SCRUB.story,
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
        return () => {
          ScrollTrigger.removeEventListener('refreshInit', size);
          gsap.set(holder, { clearProps: 'height' });
        };
      },
    },
    deps,
  );
}
