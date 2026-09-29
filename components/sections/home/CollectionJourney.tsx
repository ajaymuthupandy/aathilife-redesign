'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { home } from '@/content/copy';
import { pad2 } from '@/lib/format';
import { useHorizontalScroll, useMotion, useReveals } from '@/components/animations/hooks';
import { gsap, EASE } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Accent, Eyebrow, leadClass } from '@/components/ui/primitives';

export interface JourneyItem {
  handle: string;
  label: string;
  title: string;
  count: number;
  image: { src: string; w: number; h: number } | null;
}

/**
 * Horizontal collection journey. Desktop: vertical scroll drives the track
 * sideways (sticky) while each arch image drifts and settles. Touch and
 * reduced motion: a native, snap-aligned horizontal scroller.
 */
export function CollectionJourney({ items }: { items: JourneyItem[] }) {
  const ref = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useHorizontalScroll(ref, { track: '[data-track]', onProgress: (p) => bar.current && (bar.current.style.transform = `scaleX(${p})`) });
  // after the holder is sized, so reveal triggers measure with its height
  useReveals(ref);
  // "All categories" banner: copy rises in as the card arrives (horizontally on desktop)
  useMotion(ref, {
    desktop: () => {
      const track = ref.current?.querySelector('[data-track]');
      const containerAnimation = track && gsap.getTweensOf(track).find((t) => t.scrollTrigger);
      if (containerAnimation) revealBanner(ref.current!, { containerAnimation, start: 'left 85%' });
    },
    mobile: () => revealBanner(ref.current!, { start: 'top 80%' }),
  });

  const media = 'h-[min(56vh,460px)] lg:h-[min(52vh,500px)]';
  // wrapper: the sticky holder, sized to the track's travel by useHorizontalScroll
  return (
    <div className="bg-paper-2">
      <section ref={ref} aria-labelledby="journey-title" className="overflow-hidden bg-paper-2 motion-safe:lg:sticky motion-safe:lg:top-0">
        <div className="flex flex-col justify-center gap-[clamp(36px,6vh,64px)] py-[clamp(64px,9vh,110px)] motion-safe:lg:min-h-screen">
          <div className="wrap flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end lg:gap-10">
            <div className="flex flex-col gap-4.5">
              <Eyebrow>{home.collectionsHead.eyebrow}</Eyebrow>
              <h2 id="journey-title" className="text-h2" data-reveal-text>
                Nature, material <Accent>&amp; tradition</Accent>
              </h2>
            </div>
            <div className="max-w-[380px]" data-reveal>
              <p className={leadClass}>{home.collectionsHead.body}</p>
              <div className="mt-5 hidden h-px bg-line-strong motion-safe:lg:block" aria-hidden="true">
                <span ref={bar} className="block h-full origin-left scale-x-0 bg-forest" />
              </div>
            </div>
          </div>
          <ul
            data-track
            className="no-scrollbar rail-pad flex snap-x snap-mandatory gap-[clamp(18px,2vw,32px)] overflow-x-auto pb-2 motion-safe:lg:w-max motion-safe:lg:snap-none motion-safe:lg:overflow-visible motion-safe:lg:will-change-transform"
          >
            {items.map((j, i) => (
              <li key={j.handle} data-h-card className="w-[72vw] max-w-[340px] flex-none snap-start lg:w-[clamp(250px,24vw,360px)] lg:max-w-none">
                <Link href={`/collections/${j.handle}`} className="group flex flex-col gap-2.5">
                  <span className={`relative block overflow-hidden rounded-arch bg-stone ${media}`}>
                    <Img src={j.image?.src} alt="" fill sizes="(max-width: 1023px) 72vw, 26vw" />
                  </span>
                  <span className="mt-2 text-xs font-semibold tracking-[0.2em] text-gold-ink">{pad2(i + 1)}</span>
                  <span className="text-2xs font-semibold tracking-label text-muted uppercase">{j.label}</span>
                  <span className="font-display text-[clamp(2rem,1.4rem+1.6vw,3rem)] leading-[0.95] font-medium tracking-[-0.02em]">{j.title}</span>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-muted uppercase transition-[color,gap] duration-400 ease-silk group-hover:gap-3 group-hover:text-ink">
                    {j.count ? `${j.count} pieces` : 'Explore'} <Icon name="arrow" width={14} />
                  </span>
                </Link>
              </li>
            ))}
            <li data-h-card data-banner className="w-[80vw] max-w-[360px] flex-none snap-start lg:w-[clamp(300px,27vw,400px)] lg:max-w-none">
              <Link href="/pages/shop-categories" aria-label="All categories — browse every collection" className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-arch bg-forest-deep ${media}`}>
                <Img src="/assets/story/rudraksha-single.webp" alt="" fill sizes="(max-width: 1023px) 80vw, 28vw" className="-z-20 object-[50%_66%] transition-transform duration-1000 ease-silk group-hover:scale-[1.04]" />
                <span className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_70%_20%,rgb(196_150_84/0.28),rgb(92_60_32/0.34))] mix-blend-multiply" aria-hidden="true" />
                <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(20_32_25/0.94)_0%,rgb(20_32_25/0.7)_38%,rgb(20_32_25/0.12)_70%,rgb(20_32_25/0)_100%)]" aria-hidden="true" />
                <span className="flex flex-col items-start gap-3.5 p-[clamp(22px,2.4vw,34px)] text-on-dark">
                  <span data-banner-copy className="font-display text-[clamp(2.4rem,1.8rem+1.8vw,3.4rem)] leading-[0.95] font-medium tracking-[-0.02em]">
                    All
                    <br />
                    <Accent>categories</Accent>
                  </span>
                  <span data-banner-copy className="max-w-[30ch] text-sm leading-relaxed text-on-dark/85">
                    Everything you need for tradition, wellness and higher living.
                  </span>
                  <span data-banner-copy className={buttonClass({ variant: 'lightSolid', className: 'mt-2 transition-[color,border-color,background-color,translate] group-hover:-translate-y-0.5' })}>
                    Browse all <Arrow />
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function revealBanner(root: HTMLElement, trigger: ScrollTrigger.Vars) {
  const banner = root.querySelector<HTMLElement>('[data-banner]');
  if (!banner) return;
  const tl = gsap.timeline({ scrollTrigger: { trigger: banner, once: true, ...trigger } });
  tl.fromTo(banner.firstElementChild, { clipPath: 'inset(10% 8% 0% 8% round 999px 999px 14px 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 14px 14px)', duration: 1.3, ease: EASE.inOut }).fromTo(
    banner.querySelectorAll('[data-banner-copy]'),
    { autoAlpha: 0, y: 28 },
    { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out, stagger: 0.1, clearProps: 'transform' },
    0.35,
  );
}
