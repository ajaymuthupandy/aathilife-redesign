'use client';
import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import { home } from '@/content/copy';
import { assets } from '@/lib/assets';
import { pad2 } from '@/lib/format';
import { usePinnedSection, useReveals } from '@/components/animations/hooks';
import { gsap } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/primitives';

const steps = home.rudraksha.steps;
/** Scroll length of each chapter on desktop, in viewport heights (the sticky stage itself adds one more). */
const STEP_VH = 70;
const titleClass = 'font-display text-[clamp(3rem,1.6rem+3.8vw,6.4rem)] leading-[0.9] font-normal tracking-[-0.03em]';

/**
 * Pinned Rudraksha storytelling (featured spiritual product).
 * Desktop: the stage holds (sticky) while scroll scrubs through four chapters — each
 * image wipes away to reveal the next, the arch slowly scales and the
 * copy transitions. Mobile / reduced motion: an unpinned stacked sequence.
 */
export function RudrakshaStory() {
  const ref = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  usePinnedSection(ref, {
    holder: '[data-pin-wrap]',
    stage: '[data-pin]',
    build: (tl) => {
      const imgs = gsap.utils.toArray<HTMLElement>('[data-story-img]');
      const copies = gsap.utils.toArray<HTMLElement>('[data-story-step]');
      gsap.set(copies.slice(1), { autoAlpha: 0, y: 50 });
      gsap.set(imgs.slice(1), { scale: 1.18 });

      tl.to('[data-stage]', { scale: 1.07, duration: steps.length }, 0)
        .to('[data-copy]', { y: -60, duration: steps.length }, 0)
        .fromTo('[data-bar]', { scaleX: 1 / steps.length }, { scaleX: 1, duration: steps.length - 0.5 }, 0);

      steps.forEach((_, i) => {
        if (i === 0) return;
        const at = i - 0.5;
        tl.to(imgs[i - 1], { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'power2.inOut' }, at)
          .to(imgs[i], { scale: 1, duration: 0.9, ease: 'power2.out' }, at)
          .to(copies[i - 1], { autoAlpha: 0, y: -50, duration: 0.35, ease: 'power2.in' }, at)
          .to(copies[i], { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, at + 0.3);
      });
      tl.to({}, { duration: 0.5 }); // hold on the last chapter

      tl.eventCallback('onUpdate', () => {
        const txt = pad2(Math.min(steps.length - 1, Math.floor(tl.time() + 0.5)) + 1);
        if (counter.current && counter.current.textContent !== txt) counter.current.textContent = txt;
      });
    },
  });
  // after the story timeline exists, so later triggers are ordered after it
  useReveals(ref);

  return (
    <section ref={ref} aria-labelledby="rstory-title" className="on-dark bg-forest pt-section text-on-dark">
      <div className="wrap flex flex-col gap-4.5">
        <Eyebrow>{home.rudraksha.eyebrow}</Eyebrow>
        <h2 id="rstory-title" className="text-h2" data-reveal-text>
          The Rudraksham story
        </h2>
      </div>

      {/* Desktop: sticky sequence. The stage is centred in a full-height sticky frame,
          so the top of it is empty; tuck it under the heading to avoid a gap. */}
      <div
        data-pin-wrap
        className="hidden motion-safe:lg:-mt-[7vh] motion-safe:lg:block motion-safe:lg:h-(--story-h)"
        style={{ '--story-h': `${100 + steps.length * STEP_VH}vh` } as CSSProperties}
      >
        <div data-pin className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="wrap grid grid-cols-[minmax(300px,520px)_minmax(300px,440px)] items-center justify-center gap-[clamp(48px,8vw,140px)]">
            <div data-stage className="relative aspect-[3/4.1] h-[min(70vh,720px)] max-w-full justify-self-end overflow-hidden rounded-arch shadow-[0_50px_120px_-40px_rgb(0_0_0/0.6)] will-change-transform">
              {steps.map((s, i) => {
                const a = assets.story[s.key];
                return (
                  <div key={s.key} data-story-img className="absolute inset-0 will-change-transform [clip-path:inset(0%_0%_0%_0%)]" style={{ zIndex: steps.length - i }}>
                    <Img src={a.src} alt={i === 0 ? 'Natural Rudraksha beads held in cupped hands over a paddy field' : ''} fill sizes="520px" />
                  </div>
                );
              })}
            </div>
            <div data-copy className="relative">
              <p className="mb-6.5 text-xs font-semibold tracking-eyebrow text-gold-soft uppercase" aria-hidden="true">
                Sacred beads · <span ref={counter}>01</span> / {pad2(steps.length)}
              </p>
              <div className="grid">
                {steps.map((s) => (
                  <article key={s.key} data-story-step className="col-start-1 row-start-1 flex flex-col items-start gap-4.5">
                    <Eyebrow>{s.kicker}</Eyebrow>
                    <h3 className={titleClass}>{s.title}</h3>
                    <p className="mb-2 max-w-[40ch] leading-[1.8] text-on-dark-muted">{s.body}</p>
                    <Link href={s.href} className={buttonClass({ variant: 'light' })}>
                      {s.cta} <Arrow />
                    </Link>
                  </article>
                ))}
              </div>
              <div className="mt-10 h-px max-w-[260px] bg-line-light" aria-hidden="true">
                <span data-bar className="block h-full origin-left scale-x-25 bg-gold-soft" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & reduced motion: stacked chapters */}
      <ol className="wrap grid gap-14 pt-10 pb-section motion-safe:lg:hidden">
        {steps.map((s, i) => {
          const a = assets.story[s.key];
          return (
            <li key={s.key} data-reveal className="flex flex-col items-start gap-4">
              <div data-reveal-image className="relative mb-2.5 aspect-3/4 w-full max-w-[460px] overflow-hidden rounded-arch">
                <Img src={a.src} alt="" fill sizes="(max-width: 520px) 100vw, 460px" />
              </div>
              <Eyebrow>
                {pad2(i + 1)} / {pad2(steps.length)} · {s.kicker}
              </Eyebrow>
              <h3 className="font-display text-[clamp(2.6rem,2rem+3vw,3.6rem)] leading-[0.95] font-normal tracking-[-0.02em]">{s.title}</h3>
              <p className="mb-2 max-w-[40ch] leading-[1.8] text-on-dark-muted">{s.body}</p>
              <Link href={s.href} className={buttonClass({ variant: 'light' })}>
                {s.cta} <Arrow />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
