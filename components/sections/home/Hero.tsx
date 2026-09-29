import Link from 'next/link';
import type { CSSProperties } from 'react';
import { home } from '@/content/copy';
import { site } from '@/content/site';
import { assets } from '@/lib/assets';
import { Img } from '@/components/ui/Img';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Accent } from '@/components/ui/primitives';
import { HeroMotion } from './HeroMotion';

/** stagger slot for the CSS entrance (see .hero-rise / .hero-line in globals.css) */
const slot = (i: number) => ({ '--i': i }) as CSSProperties;

/**
 * Hero — server-rendered, so the heading, copy, CTAs and photograph are in the
 * first HTML and paint without waiting for JavaScript. The entrance (masked
 * title lines, copy rising in, the photograph settling) is CSS that starts at
 * first paint; the pinned scroll story is layered on by <HeroMotion>.
 */
export function Hero() {
  const main = assets.story['rudraksha-field'];

  // the holder is taller than the hero by the story's scroll length; the hero is
  // sticky inside it (see stickyDistance). Heights: +85svh phones, +100svh tablets,
  // +clamp(1300px,180vh,1900px) desktop; no extra length with reduced motion.
  return (
    <div className="-mt-header bg-forest-deep motion-safe:h-[calc(max(600px,100svh)+85svh)] motion-safe:md:h-[calc(max(600px,100svh)+100svh)] motion-safe:lg:h-[calc(max(640px,100svh)+clamp(1300px,180vh,1900px))]">
      <section
        data-hero-pin
        aria-labelledby="hero-title"
        className="on-dark relative flex motion-safe:sticky motion-safe:top-0 min-h-[max(600px,100svh)] flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_78%_40%,#2c4634_0%,var(--color-forest)_45%,var(--color-forest-deep)_100%)] pt-header text-on-dark lg:min-h-[max(640px,100svh)]"
      >
        <HeroMotion iw={main.w} ih={main.h} />
        <div data-hero-warm className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_90%_at_55%_45%,#3b5138_0%,#2a4030_48%,#1b2b20_100%)] opacity-0" aria-hidden="true" />
        <div className="grain pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="wrap relative grid flex-1 grid-cols-1 items-end gap-[clamp(24px,4vw,72px)] pb-7 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:py-[clamp(24px,4vh,56px)]">
          <div data-hero-content className="relative z-2 flex flex-col gap-[clamp(20px,2.6vw,32px)] pt-[30vh] lg:pt-0">
            <p className="hero-rise flex flex-wrap gap-x-2.5 gap-y-1.5 text-xs font-semibold tracking-eyebrow text-gold-soft uppercase" style={slot(0)}>
              {site.mantras.map((m, i) => (
                <span key={m}>
                  {i > 0 && (
                    <i aria-hidden="true" className="mr-2.5 not-italic opacity-60">
                      ·
                    </i>
                  )}
                  {m}
                </span>
              ))}
            </p>
            <h1 id="hero-title" className="text-display font-normal">
              <span className="hero-line">
                <span style={slot(0)}>{home.hero.title[0]}</span>
              </span>{' '}
              <Accent className="hero-line text-[#efe3c8]">
                <span style={slot(1)}>{home.hero.title[1]}</span>
              </Accent>
            </h1>
            <p className="hero-rise m-0 max-w-[46ch] text-md text-on-dark-muted" style={slot(1)}>
              {home.hero.lead}
            </p>
            <div className="hero-rise flex flex-wrap gap-3" style={slot(2)}>
              <Link href="/collections/all" className={buttonClass({ variant: 'lightSolid' })}>
                Explore Aathi Life <Arrow />
              </Link>
              <Link href="/pages/shop-categories" className={buttonClass({ variant: 'light' })}>
                Shop by category
              </Link>
            </div>
          </div>

          {/* the arch slot: on desktop the figure breaks out of it and the arch becomes a growing clip-path window */}
          <div aria-hidden="true" className="absolute inset-0 lg:relative lg:inset-auto lg:h-[min(74vh,760px)] lg:min-h-[460px]">
            <div data-hero-slot className="absolute inset-0 lg:right-[6%] lg:left-[14%]">
              <figure
                data-hero-main
                className="absolute inset-0 m-0 overflow-hidden lg:rounded-arch lg:shadow-lift after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(20_32_25/0.35)_0%,rgb(20_32_25/0.2)_30%,rgb(20_32_25/0.88)_72%,var(--color-forest-deep)_100%)] after:content-[''] lg:after:hidden"
              >
                <div data-hero-media className="absolute inset-0 will-change-transform">
                  <div data-hero-zoom className="absolute inset-0 origin-[50%_57%]">
                    <Img src={main.src} alt="" fill priority sizes="(max-width: 1023px) 100vw, 45vw" className="hero-settle object-[50%_57%]" />
                  </div>
                </div>
                <div
                  data-hero-scrim
                  className="pointer-events-none absolute inset-0 z-1 bg-[linear-gradient(180deg,transparent_45%,rgb(20_32_25/0.55)_100%)] opacity-0 lg:bg-[radial-gradient(55%_70%_at_90%_62%,rgb(20_32_25/0.82)_0%,rgb(20_32_25/0.5)_45%,transparent_80%)]"
                />
              </figure>
            </div>
          </div>
        </div>

        {/* "Rooted in tradition" — revealed once the photograph has taken over */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(14vh+20px)] z-5 lg:bottom-[24vh]">
          <div data-hero-story className="wrap flex flex-col items-start lg:items-end lg:text-right">
            <p className="invisible m-0 max-w-[15ch] font-display text-[clamp(2rem,1.3rem+2.6vw,3.9rem)] leading-[1.02] font-normal tracking-[-0.015em] text-on-dark [text-shadow:0_2px_24px_rgb(20_32_25/0.35)]">
              {home.hero.story.lines[0]} <Accent className="block text-[#efe3c8]">{home.hero.story.lines[1]}</Accent>
            </p>
            <ul className="invisible mt-5 flex flex-col gap-1.5 border-t border-line-light pt-4 text-2xs font-semibold tracking-[0.2em] text-gold-soft uppercase lg:mt-7 lg:pt-5">
              {home.hero.story.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>

        <div data-hero-veil aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-4 h-[8vh] max-h-24 bg-[linear-gradient(180deg,rgb(244_239_229/0)_0%,rgb(244_239_229/0.06)_40%,rgb(244_239_229/0.3)_70%,rgb(244_239_229/0.75)_90%,var(--color-paper)_100%)] opacity-0 lg:h-[12vh] lg:max-h-32" />

        <div data-hero-foot className="wrap relative z-2 hidden items-center justify-between gap-6 border-t border-line-light pt-5.5 pb-7 lg:flex">
          <ul className="hero-rise flex flex-wrap gap-x-8 gap-y-2 text-xs font-medium tracking-[0.14em] text-on-dark-muted uppercase" style={slot(3)}>
            <li>
              <strong className="font-semibold text-on-dark">{home.hero.stat}</strong>
            </li>
            {site.promises.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <span className="flex flex-none items-center gap-3 text-2xs tracking-[0.2em] text-on-dark-muted uppercase">
            Scroll <span data-hero-cue className="h-9 w-px animate-scrollcue bg-[linear-gradient(var(--color-gold-soft),transparent)]" />
          </span>
        </div>
      </section>
    </div>
  );
}
