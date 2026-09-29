'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { home } from '@/content/copy';
import { site } from '@/content/site';
import { assets } from '@/lib/assets';
import { stickyDistance, useMotion } from '@/components/animations/hooks';
import { gsap, ScrollTrigger, EASE, SCRUB, SplitText, markMotionReady, MQ } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Accent } from '@/components/ui/primitives';

/** Focal point of the Rudraksha photograph (the cupped hands). */
const FOCUS = { x: 0.5, y: 0.57 };

type Box = { x: number; y: number; w: number; h: number; rt: number; rb: number };
const box = (cx: number, cy: number, w: number, h: number, rt: number, rb: number): Box => ({ x: cx - w / 2, y: cy - h / 2, w, h, rt, rb });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r2 = (n: number) => Math.round(n * 100) / 100;

/** clip-path window for `b` inside a W×H frame. */
const clipOf = (b: Box, W: number, H: number) =>
  `inset(${r2(b.y)}px ${r2(W - b.x - b.w)}px ${r2(H - b.y - b.h)}px ${r2(b.x)}px round ${r2(b.rt)}px ${r2(b.rt)}px ${r2(b.rb)}px ${r2(b.rb)}px)`;

/**
 * Transform that makes the natural-size photo layer (iw×ih, origin 0 0) cover
 * `b` exactly like `object-fit: cover` would. Window and photo move together,
 * so every in-between state stays fully covered and never distorts.
 */
const coverOf = (b: Box, iw: number, ih: number) => {
  const k = Math.max(b.w / iw, b.h / ih);
  return { x: r2(b.x + (b.w - iw * k) * FOCUS.x), y: r2(b.y + (b.h - ih * k) * FOCUS.y), scale: k };
};

/**
 * Hero — pinned, scroll-driven story. The welcome copy drifts left and fades
 * while the single Rudraksha photograph grows out of its arch into a nearly
 * full-screen frame, the "Rooted in tradition" overlay settles in, and the
 * bottom edge melts into the paper tone of the next section.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const main = assets.story['rudraksha-field'];

  useMotion(ref, {
    motion: () => {
      const split = SplitText.create('[data-hero-title]', { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.25, ease: EASE.expo, stagger: 0.09, delay: 0.15 }) });
      const intro = gsap.timeline({ defaults: { ease: EASE.out } });
      // the wipe-up unveil suits the arch on desktop; below lg the photo is the full-bleed
      // background (and the LCP element), so it stays painted and only settles from a zoom
      if (window.matchMedia(MQ.desktop).matches) {
        intro.fromTo('[data-hero-media]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0);
      }
      intro
        .from('[data-hero-main] img', { scale: 1.25, duration: 2.2 }, 0)
        .fromTo('[data-hero-fade]', { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.45);
      markMotionReady();
      return () => split.revert();
    },

    desktop: () => {
      const section = ref.current!;
      const holder = section.parentElement!;
      const slot = section.querySelector<HTMLElement>('[data-hero-slot]')!;
      const figure = section.querySelector<HTMLElement>('[data-hero-main]')!;
      const media = section.querySelector<HTMLElement>('[data-hero-media]')!;
      const iw = main.w;
      const ih = main.h;
      let W = 0;
      let H = 0;
      let S: Box[] = [];

      // The figure is widened to the whole hero and the arch becomes a clip-path
      // window, so it can grow past its column. Measured again on every refresh.
      const layout = () => {
        const s = section.getBoundingClientRect();
        const a = slot.getBoundingClientRect();
        W = s.width;
        H = s.height;
        const A = { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
        // offset with a transform, not left/top: the box keeps its start point, so the
        // breakout is not recorded as a layout shift (CLS) when it happens after first paint
        Object.assign(figure.style, { inset: 'auto', left: '0', top: '0', width: `${W}px`, height: `${H}px`, transform: `translate(${-A.x}px, ${-A.y}px)`, borderRadius: '0', boxShadow: 'none' });
        Object.assign(media.style, { inset: 'auto', left: '0', top: '0', width: `${iw}px`, height: `${ih}px`, transformOrigin: '0 0' });

        const cx = A.x + A.w / 2;
        const cy = A.y + A.h / 2;
        // the CSS arch (999px 999px 14px 14px) as the browser clamps it
        const f = Math.min(A.w / 1998, A.h / 1013);
        const w2 = A.w * 1.12;
        const h2 = Math.min(A.h * 1.1, H * 0.9);
        const w3 = clamp(W * 0.56, A.w * 1.3, W * 0.7);
        const h3 = Math.min(H * 0.86, A.h * 1.25);
        const mx = clamp(W * 0.025, 16, 44);
        const my = clamp(H * 0.04, 16, 40);
        S = [
          { ...A, rt: 999 * f, rb: 14 * f }, // welcome: arch on the right
          box(mix(cx, W / 2, 0.15), cy, w2, h2, w2 / 2, 8), // 20%: grows, drifts toward centre
          box(mix(cx, W / 2, 0.72), mix(cy, H / 2, 0.8), w3, h3, Math.min(w3 / 2, h3 * 0.42), 16), // 50%: image-led
          { x: mx, y: my, w: W - mx * 2, h: H - my * 2, rt: 22, rb: 22 }, // 80%: dominant, forest edge still visible
          { x: 0, y: 0, w: W, h: H, rt: 0, rb: 0 }, // 100%: full bleed
        ];
      };
      layout();
      ScrollTrigger.addEventListener('refreshInit', layout);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        // the holder's CSS height sets the story length (≈ clamp(1300px, 180vh, 1900px))
        scrollTrigger: { trigger: holder, start: 'top top', end: () => `+=${stickyDistance(holder, section)}`, scrub: SCRUB.story, invalidateOnRefresh: true },
      });

      // photograph: window + photo layer move as one, segment by segment
      const cover = (j: number) => ({ x: () => coverOf(S[j], iw, ih).x, y: () => coverOf(S[j], iw, ih).y, scale: () => coverOf(S[j], iw, ih).scale });
      const at = [0, 0.22, 0.5, 0.78, 1];
      for (let i = 1; i < at.length; i++) {
        const seg = { duration: at[i] - at[i - 1], immediateRender: i === 1 };
        tl.fromTo(figure, { clipPath: () => clipOf(S[i - 1], W, H) }, { clipPath: () => clipOf(S[i], W, H), ...seg }, at[i - 1]);
        tl.fromTo(media, cover(i - 1), { ...cover(i), ...seg }, at[i - 1]);
      }
      tl.fromTo('[data-hero-zoom]', { scale: 1 }, { scale: 1.1, duration: 1, ease: 'power1.in' }, 0)
        // welcome copy: slides left, stays readable, then leaves
        .to('[data-hero-content]', { x: -80, autoAlpha: 0.45, duration: 0.22 }, 0)
        .to('[data-hero-content]', { x: -180, autoAlpha: 0, duration: 0.28, ease: 'power1.in' }, 0.22)
        .to('[data-hero-foot]', { autoAlpha: 0, y: 16, duration: 0.12 }, 0)
        // a gentle warming of the forest tone behind the image
        .to('[data-hero-warm]', { opacity: 1, duration: 0.5 }, 0)
        // editorial overlay
        .to('[data-hero-scrim]', { opacity: 1, duration: 0.25 }, 0.55)
        .fromTo('[data-hero-story] > *', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.14, stagger: 0.05, ease: 'power2.out' }, 0.62)
        // soft hand-off to the paper-toned collections below
        .to('[data-hero-veil]', { opacity: 1, duration: 0.3 }, 0.7);

      // the looping scroll cue fades out with the footer early in the story: stop it ticking once it's gone
      const cue = section.querySelector<HTMLElement>('[data-hero-cue]');
      const cuePlay = (on: boolean) => cue && (cue.style.animationPlayState = on ? '' : 'paused');
      const cueStop = ScrollTrigger.create({ trigger: holder, start: 'top -15%', onEnter: () => cuePlay(false), onLeaveBack: () => cuePlay(true) });

      return () => {
        cueStop.kill();
        cue?.style.removeProperty('animation-play-state');
        ScrollTrigger.removeEventListener('refreshInit', layout);
        figure.removeAttribute('style');
        media.removeAttribute('style');
      };
    },

    // tablet + phones: the photograph is already full-bleed, so the story is a
    // shorter pin with a slow push-in, the copy easing out and the overlay taking over
    mobile: () => {
      const tablet = window.innerWidth >= 768;
      const section = ref.current!;
      const holder = section.parentElement!;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: holder, start: 'top top', end: () => `+=${stickyDistance(holder, section)}`, scrub: SCRUB.story, invalidateOnRefresh: true },
      });
      tl.fromTo('[data-hero-zoom]', { scale: 1 }, { scale: tablet ? 1.1 : 1.08, duration: 1 }, 0)
        .to('[data-hero-content]', { x: tablet ? -40 : -24, autoAlpha: 0.45, duration: 0.25 }, 0)
        .to('[data-hero-content]', { x: tablet ? -80 : -40, autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0.25)
        .to('[data-hero-warm]', { opacity: 1, duration: 0.5 }, 0)
        .to('[data-hero-scrim]', { opacity: 1, duration: 0.25 }, 0.45)
        .fromTo('[data-hero-story] > *', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.06, ease: 'power2.out' }, 0.5)
        .to('[data-hero-veil]', { opacity: 1, duration: 0.35 }, 0.65);
    },

    reduce: () => markMotionReady(),
  });

  // the holder is taller than the hero by the story's scroll length; the hero is
  // sticky inside it (see stickyDistance). Heights: +85svh phones, +100svh tablets,
  // +clamp(1300px,180vh,1900px) desktop; no extra length with reduced motion.
  return (
    <div className="-mt-header bg-forest-deep motion-safe:h-[calc(max(600px,100svh)+85svh)] motion-safe:md:h-[calc(max(600px,100svh)+100svh)] motion-safe:lg:h-[calc(max(640px,100svh)+clamp(1300px,180vh,1900px))]">
      <section
        ref={ref}
        data-hero-pin
        aria-labelledby="hero-title"
        className="on-dark relative flex motion-safe:sticky motion-safe:top-0 min-h-[max(600px,100svh)] flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_78%_40%,#2c4634_0%,var(--color-forest)_45%,var(--color-forest-deep)_100%)] pt-header text-on-dark lg:min-h-[max(640px,100svh)]"
      >
        <div data-hero-warm className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_90%_at_55%_45%,#3b5138_0%,#2a4030_48%,#1b2b20_100%)] opacity-0" aria-hidden="true" />
        <div className="grain pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="wrap relative grid flex-1 grid-cols-1 items-end gap-[clamp(24px,4vw,72px)] pb-7 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:py-[clamp(24px,4vh,56px)]">
          <div data-hero-content className="relative z-2 flex flex-col gap-[clamp(20px,2.6vw,32px)] pt-[30vh] lg:pt-0">
            <p data-hero-fade className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-xs font-semibold tracking-eyebrow text-gold-soft uppercase">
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
            <h1 id="hero-title" data-hero-title data-reveal-text className="text-display font-normal">
              {home.hero.title[0]} <Accent className="block text-[#efe3c8]">{home.hero.title[1]}</Accent>
            </h1>
            <p data-hero-fade className="m-0 max-w-[46ch] text-md text-on-dark-muted">
              {home.hero.lead}
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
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
                    <Img src={main.src} alt="" fill priority sizes="(max-width: 1023px) 100vw, 45vw" className="object-[50%_57%]" />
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
          <ul data-hero-fade className="flex flex-wrap gap-x-8 gap-y-2 text-xs font-medium tracking-[0.14em] text-on-dark-muted uppercase">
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
