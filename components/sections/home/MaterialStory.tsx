'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { home } from '@/content/copy';
import { materialNotes } from '@/content/taxonomy';
import { assets } from '@/lib/assets';
import { cn } from '@/lib/cn';
import { pad2 } from '@/lib/format';
import { stickyDistance, useMotion, useReveals } from '@/components/animations/hooks';
import { EASE, gsap, prefersReducedMotion, SCRUB, ScrollTrigger } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { textLinkClass } from '@/components/ui/Button';
import { Accent, Eyebrow, leadClass } from '@/components/ui/primitives';

const MATERIALS = home.materials;
const TOTAL = MATERIALS.length;
const guide = home.materialGuide;
/** The story opens on the first material (Karungali) and scrolls through them in order. */
const START = 0;
/** Sticky scroll distance per material on desktop, in viewport heights (the stage itself adds one more). */
const STEP_VH = 50;
/** Material for a sticky-scroll progress: equal segments, one per material. */
const indexAt = (progress: number) => Math.min(TOTAL - 1, Math.max(0, Math.floor(progress * TOTAL)));

/**
 * Arch at a fixed 0.73 aspect: the top radius is half the width (36.5% of the height),
 * so the dome is a true semicircle at every size, with a softly rounded foot.
 */
const ARCH = 'aspect-[73/100] rounded-[50%_50%_18px_18px/36.5%_36.5%_18px_18px]';

const arrowBtn =
  'inline-grid size-12 place-items-center rounded-full border border-line-strong text-ink transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-on-dark lg:size-16 [&>svg]:size-[18px] lg:[&>svg]:size-5';

/**
 * Sacred materials — editorial horizontal storytelling: a material index on the
 * left, copy + material guide in the centre and one large arched image that
 * cross-fades between materials on the right. On desktop the section holds (sticky) and
 * scrolling steps through the materials in order; smaller screens use tap/arrows.
 */
export function MaterialStory() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(START);
  const shown = useRef(START);
  /** Desktop sticky-scroll trigger; null on mobile/tablet and with reduced motion, where the story is click/tap only. */
  const pin = useRef<ScrollTrigger | null>(null);
  /** While a click scrolls the page to a material, ignore the in-between steps it passes. */
  const seeking = useRef<{ to: number; timer: number } | null>(null);

  const endSeek = useCallback(() => {
    if (seeking.current) window.clearTimeout(seeking.current.timer);
    seeking.current = null;
  }, []);

  useReveals(ref);
  useMotion(ref, {
    motion: () => {
      gsap.from('[data-mat-nav]', { autoAlpha: 0, y: 30, duration: 1.1, ease: EASE.out, scrollTrigger: { trigger: '[data-mat-nav]', start: 'top 88%', once: true } });
      gsap.from('[data-mat-figure]', { autoAlpha: 0, scale: 0.96, duration: 1.4, ease: EASE.out, scrollTrigger: { trigger: '[data-mat-figure]', start: 'top 85%', once: true } });
    },
    desktop: () => {
      const section = ref.current!;
      const holder = section.parentElement!;
      // hold the section (sticky) and step through the materials in order: 1 → 5 scrolling down, 5 → 1 scrolling up
      pin.current = ScrollTrigger.create({
        trigger: holder,
        start: 'top top',
        end: () => `+=${stickyDistance(holder, section)}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = indexAt(self.progress);
          if (seeking.current) {
            if (i !== seeking.current.to) return;
            endSeek();
          }
          // onUpdate fires every scroll frame; re-render only when the material changes
          if (i !== shown.current) setActive(i);
        },
      });
      gsap.fromTo('[data-mat-drift]', { yPercent: -2.5 }, { yPercent: 2.5, ease: 'none', force3D: true, scrollTrigger: { trigger: holder, start: 'top bottom', end: 'bottom top', scrub: SCRUB.drift } });
      return () => {
        pin.current = null;
        endSeek();
      };
    },
  });

  // material switch: incoming image cross-fades in on top while settling from a slight zoom; the ones
  // underneath fade out once it covers them. Tweens start from the current state, so fast scrolling
  // (or reversing mid-change) never jumps or flickers.
  useEffect(() => {
    const root = ref.current;
    const from = shown.current;
    const to = active;
    if (!root || from === to) return;
    shown.current = to;
    // mobile index row scrolls sideways: keep the active item in view without moving the page
    const list = root.querySelector<HTMLElement>('[data-mat-list]');
    const item = list?.children[to] as HTMLElement | undefined;
    if (list && item && list.scrollWidth > list.clientWidth) list.scrollTo({ left: item.offsetLeft - list.offsetLeft - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

    const slides = gsap.utils.toArray<HTMLElement>('[data-mat-slide]', root);
    const caps = gsap.utils.toArray<HTMLElement>('[data-mat-caption]', root);
    gsap.killTweensOf([...slides, ...caps]);

    if (prefersReducedMotion()) {
      gsap.set(slides, { autoAlpha: (i) => (i === to ? 1 : 0), scale: 1, zIndex: 0 });
      gsap.set(caps, { autoAlpha: (i) => (i === to ? 1 : 0), y: 0 });
      return;
    }
    const hidden = (el: HTMLElement) => Number(gsap.getProperty(el, 'opacity')) < 0.01;
    const rest = <T,>(els: T[]) => els.filter((_, i) => i !== to);
    if (hidden(slides[to])) gsap.set(slides[to], { scale: 1.06 });
    if (hidden(caps[to])) gsap.set(caps[to], { y: 16 });
    gsap.set(rest(slides), { zIndex: 1 });
    gsap.set(slides[to], { zIndex: 2 });

    const tl = gsap.timeline();
    tl.to(slides[to], { autoAlpha: 1, scale: 1, duration: 1, ease: EASE.inOut }, 0)
      .to(slides[from], { scale: 1.03, duration: 1, ease: EASE.inOut }, 0)
      .to(rest(slides), { autoAlpha: 0, duration: 0.35, ease: EASE.soft }, 0.7)
      .set(rest(slides), { scale: 1 })
      .to(rest(caps), { autoAlpha: 0, y: -12, duration: 0.35, ease: EASE.soft }, 0)
      .to(caps[to], { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE.out }, 0.35);
    return () => {
      tl.kill();
    };
  }, [active]);

  /**
   * Single entry point for clicks and arrows. On desktop the page scrolls to the material's step in
   * the pinned range, so scroll position and the active material never disagree.
   */
  const go = useCallback(
    (n: number) => {
      const i = ((n % TOTAL) + TOTAL) % TOTAL;
      const st = pin.current;
      if (st) {
        endSeek();
        const timer = window.setTimeout(() => {
          // the scroll was interrupted before reaching the target: follow wherever it stopped
          seeking.current = null;
          if (pin.current?.isActive) setActive(indexAt(pin.current.progress));
        }, 1500);
        seeking.current = { to: i, timer };
        window.scrollTo({ top: st.start + ((i + 0.5) / TOTAL) * (st.end - st.start), behavior: 'smooth' });
      }
      setActive(i);
    },
    [endSeek],
  );
  const current = MATERIALS[active];

  const arrows = (className?: string) => (
    <div className={cn('flex items-center gap-3', className)}>
      <button type="button" className={arrowBtn} onClick={() => go(active - 1)} aria-label={`Previous material: ${MATERIALS[(active - 1 + TOTAL) % TOTAL].title}`}>
        <Icon name="arrowLeft" />
      </button>
      <button type="button" className={arrowBtn} onClick={() => go(active + 1)} aria-label={`Next material: ${MATERIALS[(active + 1) % TOTAL].title}`}>
        <Icon name="arrow" />
      </button>
    </div>
  );
  const counter = (className?: string) => (
    <p className={cn('text-sm tracking-[0.14em] text-muted-2 tabular-nums', className)} aria-hidden="true">
      <span className="text-ink">{pad2(active + 1)}</span> / {pad2(TOTAL)}
    </p>
  );

  // holder: one viewport for the sticky stage + STEP_VH per material (desktop, motion only)
  return (
    <div className="motion-safe:lg:h-(--mat-h)" style={{ '--mat-h': `${100 + STEP_VH * TOTAL}vh` } as CSSProperties}>
      <section
        ref={ref}
        aria-labelledby="materials-title"
        aria-roledescription="carousel"
        className="relative overflow-hidden py-section-tight motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:flex motion-safe:lg:h-screen motion-safe:lg:items-center motion-safe:lg:py-header"
      >
        <div className="wrap grid motion-safe:lg:w-full grid-cols-1 gap-y-10 md:gap-y-12 lg:grid-cols-[minmax(170px,0.42fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-[clamp(32px,4vw,72px)] xl:gap-x-[clamp(48px,5vw,96px)]">
          {/* ---------- copy + material guide ---------- */}
          <div className="flex flex-col lg:col-start-2 lg:row-start-1 lg:self-center">
            <Eyebrow>From the earth, by hand</Eyebrow>
            <h2 id="materials-title" className="mt-4 text-h2 lg:mt-5" data-reveal-text>
              Sacred <Accent>materials</Accent>
            </h2>
            <p className={cn(leadClass, 'mt-5 max-w-[46ch] lg:mt-6')} data-reveal>
              Wood from old trees, beads from the Rudraksha tree, crystal, stone and metal — each material carries its own tradition. Photographed in the fields and gardens of Kanyakumari.
            </p>
            <div className="mt-7 lg:mt-9" data-reveal>
              <Link href="/pages/shop-categories" className={textLinkClass()}>
                Explore our materials <Icon name="arrow" width={14} />
              </Link>
            </div>

            <div className="mt-10 border-t border-line pt-8 lg:mt-[clamp(40px,4.4vw,64px)] lg:pt-9" data-reveal>
              <div className="grid grid-cols-[auto_1fr] gap-x-4.5 gap-y-3">
                <span className="row-span-3 pt-0.5 text-gold [&>svg]:size-7" aria-hidden="true">
                  <Icon name="leaf" />
                </span>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-gold-ink">{guide.title}</h3>
                <p className="max-w-[44ch] text-sm leading-relaxed text-muted">
                  {guide.lines[0]}
                  <br />
                  {guide.lines[1]}
                </p>
                <Link href="/collections/all" className={textLinkClass('mt-2 justify-self-start text-2xs')}>
                  View all materials <Icon name="arrow" width={13} />
                </Link>
              </div>
            </div>
          </div>

          {/* ---------- featured image ---------- */}
          <figure data-mat-figure className="mx-auto w-full max-w-[400px] md:max-w-[440px] lg:col-start-3 lg:row-start-1 lg:mr-0 lg:max-w-[530px] lg:self-center motion-safe:lg:max-w-[min(530px,calc((100vh-2*var(--spacing-header)-24px)*0.73))]">
            <div className={cn('relative isolate w-full overflow-hidden bg-paper-2', ARCH)}>
              <div data-mat-drift className="absolute inset-x-0 top-[-5%] h-[110%]">
                {MATERIALS.map((m, i) => {
                  const a = assets.story[m.key];
                  return (
                    <div
                      key={m.key}
                      data-mat-slide
                      inert={i !== active}
                      className={cn('absolute inset-0 will-change-transform', i === START ? 'visible opacity-100' : 'invisible opacity-0')}
                    >
                      <Img src={a.src} w={a.w} h={a.h} alt={`${m.title} — AathiLife`} sizes="(max-width: 1023px) 440px, 530px" className="size-full object-cover object-[50%_62%]" />
                    </div>
                  );
                })}
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-3 h-[48%] bg-[linear-gradient(to_top,rgb(20_32_25/0.66),rgb(20_32_25/0.24)_55%,transparent)]" />
              <figcaption className="absolute inset-x-0 bottom-0 z-4 grid p-[clamp(22px,2.4vw,34px)] text-on-dark">
                {MATERIALS.map((m, i) => (
                  <div
                    key={m.key}
                    data-mat-caption
                    inert={i !== active}
                    className={cn('col-start-1 row-start-1 flex flex-col items-start gap-2.5 self-end', i === START ? 'visible opacity-100' : 'invisible opacity-0')}
                  >
                    <Link href={`/collections/${m.handle}`} className="font-display text-[clamp(1.9rem,1.3rem+1.6vw,2.9rem)] leading-none transition-opacity duration-300 hover:opacity-80">
                      {m.title}
                    </Link>
                    <span className="max-w-[40ch] text-sm leading-relaxed text-on-dark/90 md:text-[0.95rem]">{materialNotes[m.handle]}</span>
                  </div>
                ))}
              </figcaption>
            </div>
          </figure>

          {/* ---------- material index ---------- */}
          <div data-mat-nav className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1 lg:justify-between lg:gap-10 lg:pt-[clamp(40px,4.4vw,72px)]">
            <nav aria-label="Materials">
              <ol data-mat-list className="no-scrollbar -mx-(--spacing-gutter) flex snap-x overflow-x-auto scroll-px-(--spacing-gutter) px-(--spacing-gutter) lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                {MATERIALS.map((m, i) => {
                  const on = i === active;
                  return (
                    <li key={m.key} className="flex-none snap-start sm:flex-1">
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-current={on ? 'true' : undefined}
                        aria-label={`${m.title}, material ${i + 1} of ${TOTAL}`}
                        className={cn(
                          'group relative flex min-h-11 w-full items-baseline gap-2 border-t pt-3 pr-6 text-left transition-colors duration-300',
                          'lg:grid lg:min-h-0 lg:grid-cols-[30px_14px_1fr] lg:items-center lg:gap-x-5 lg:border-t-0 lg:py-[clamp(18px,2.3vw,34px)] lg:pr-0',
                          on ? 'border-ink text-ink' : 'border-line text-muted-2 hover:text-ink',
                        )}
                      >
                        <span className={cn('text-xs tracking-[0.08em] tabular-nums lg:text-[0.95rem]', on && 'lg:font-display lg:text-[1.15rem]')}>{pad2(i + 1)}</span>
                        {/* vertical rail + marker (desktop): spans the full row so segments join */}
                        <span aria-hidden="true" className="hidden lg:block" />
                        <span aria-hidden="true" className={cn('absolute left-[56.5px] hidden w-px bg-line-strong lg:block', i === 0 ? 'top-1/2' : 'top-0', i === TOTAL - 1 ? 'bottom-1/2' : 'bottom-0')} />
                        <span
                          aria-hidden="true"
                          className={cn(
                            'absolute top-1/2 left-[57px] hidden size-[11px] -translate-1/2 rounded-full border bg-paper transition-all duration-300 lg:block',
                            on ? 'border-ink bg-[radial-gradient(circle,var(--color-ink)_0_2.5px,var(--color-paper)_3px)] ring-4 ring-paper' : 'border-line-strong ring-4 ring-paper group-hover:border-ink',
                          )}
                        />
                        <span className={cn('font-display text-lg whitespace-nowrap lg:text-[1.3rem]', on && 'font-medium')}>{m.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <div className="flex items-center justify-between lg:w-max lg:justify-start lg:gap-14">
              {counter('lg:text-base lg:tracking-[0.08em]')}
              {arrows()}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {current.title}, {active + 1} of {TOTAL}
          </p>
        </div>
      </section>
    </div>
  );
}
