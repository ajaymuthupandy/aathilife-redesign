'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { useMotion } from '@/components/animations/hooks';
import { gsap, SplitText, EASE, SCRUB, markMotionReady } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Accent } from '@/components/ui/primitives';

const KEYWORDS = ['Tradition', 'Wellness', 'Higher living'];

/**
 * "Aathi — the ancient source" — cinematic editorial banner below Featured collections:
 * a teacher and students beneath an old tree, the copy set on the shaded left.
 * The photograph settles in with a slow zoom, then drifts gently on scroll.
 */
export function AathiSource() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, {
    motion: () => {
      const section = ref.current!;
      const split = SplitText.create('[data-src-title]', { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true });
      gsap.set('[data-src-fade]', { autoAlpha: 0, y: 32 });
      gsap.set('[data-src-word]', { autoAlpha: 0, y: 14 });

      gsap
        .timeline({ defaults: { ease: EASE.out }, scrollTrigger: { trigger: section, start: 'top 72%', once: true } })
        .fromTo('[data-src-img]', { scale: 1.14, autoAlpha: 0.35 }, { scale: 1, autoAlpha: 1, duration: 2.4, ease: EASE.soft }, 0)
        .to('[data-src-fade="eyebrow"]', { autoAlpha: 1, y: 0, duration: 1 }, 0.3)
        .from(split.lines, { yPercent: 110, duration: 1.3, ease: EASE.expo, stagger: 0.12 }, 0.4)
        .to('[data-src-fade="body"]', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.8)
        .to('[data-src-word]', { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 1.1);

      // slow scroll drift of the photograph inside its frame
      gsap.fromTo('[data-src-drift]', { yPercent: -4 }, { yPercent: 4, ease: 'none', force3D: true, scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: SCRUB.drift } });

      markMotionReady();
      return () => split.revert();
    },
    reduce: () => markMotionReady(),
  });

  return (
    <section
      ref={ref}
      aria-labelledby="source-title"
      className="on-dark relative isolate flex min-h-[clamp(620px,168vw,760px)] overflow-hidden bg-forest-deep text-white md:min-h-[clamp(560px,62vw,720px)] lg:min-h-[clamp(560px,51.25vw,880px)]"
    >
      <div data-src-drift className="absolute inset-x-0 top-[17%] -bottom-[5%] -z-10 mask-[linear-gradient(180deg,transparent,black_16%)] md:-top-[5%] md:mask-none" aria-hidden="true">
        <div data-src-img className="absolute inset-0">
          <Img
            src="/assets/story/aathi-source.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[64%_center] md:object-[58%_center] lg:object-center"
          />
        </div>
      </div>
      {/* readability: shade the copy side, keep the teacher and the sunlight open */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(12,17,12,0.82)_0%,rgba(12,17,12,0.5)_42%,rgba(12,17,12,0.12)_62%,rgba(12,17,12,0.7)_100%)] md:bg-[linear-gradient(90deg,rgba(12,17,12,0.8)_0%,rgba(12,17,12,0.55)_34%,rgba(12,17,12,0.12)_62%,rgba(12,17,12,0)_100%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[linear-gradient(0deg,rgba(12,17,12,0.55),transparent)]" aria-hidden="true" />

      <div className="wrap relative flex w-full flex-col justify-between gap-10 py-[clamp(40px,5vw,80px)]">
        <div className="flex max-w-[34rem] flex-col items-start gap-[clamp(18px,2vw,28px)]">
          <p data-src-fade="eyebrow" className="flex items-center text-2xs font-medium tracking-eyebrow text-white/80 uppercase">
            Aathi — The ancient source
          </p>
          <h2 id="source-title" data-src-title className="font-display text-[clamp(2.5rem,1.3rem+4.4vw,5.6rem)] leading-[1.02] font-normal tracking-[-0.015em] text-white">
            <span className="block">For a sacred life.</span>
            <Accent className="block">For a peaceful life.</Accent>
          </h2>
          <p data-src-fade="body" className="m-0 max-w-[29ch] text-md leading-relaxed text-white/85">
            A journey into ancient wisdom, <br className="hidden md:block" />
            natural living and inner balance.
          </p>
          <div data-src-fade="body" className="pt-2">
            <Link href="/pages/about" className={buttonClass({ variant: 'light', className: 'border-white/55 px-7.5 tracking-[0.2em]' })}>
              Our story <Arrow size={14} />
            </Link>
          </div>
        </div>

        <ul className="m-0 flex list-none flex-wrap items-center gap-y-2 p-0 text-2xs font-medium tracking-[0.22em] text-white/85 uppercase">
          {KEYWORDS.map((k, i) => (
            <li key={k} data-src-word className="flex items-center">
              {i > 0 && <span className="mx-[clamp(14px,2.6vw,40px)] h-4 w-px bg-white/45" aria-hidden="true" />}
              {k}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
