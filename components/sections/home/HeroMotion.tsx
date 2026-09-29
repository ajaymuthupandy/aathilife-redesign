'use client';
import { useLayoutEffect, useRef } from 'react';
import { stickyDistance, useMotion } from '@/components/animations/hooks';
import { gsap, ScrollTrigger, SCRUB } from '@/components/animations/gsap';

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
 * The hero's scroll story — a progressive enhancement over the server-rendered
 * hero (Hero.tsx). The welcome copy drifts left and fades while the photograph
 * grows out of its arch into a nearly full-screen frame, the "Rooted in
 * tradition" overlay settles in, and the bottom edge melts into the paper tone
 * of the next section. The entrance animation is pure CSS (globals.css), so
 * nothing in the hero waits for this script.
 */
export function HeroMotion({ iw, ih }: { iw: number; ih: number }) {
  const marker = useRef<HTMLSpanElement>(null);
  const ref = useRef<HTMLElement | null>(null);
  // declared before useMotion, so the scope is set when its layout effect runs
  useLayoutEffect(() => {
    ref.current = marker.current?.closest<HTMLElement>('[data-hero-pin]') ?? null;
  }, []);

  useMotion(ref, {
    desktop: () => {
      const section = ref.current!;
      const holder = section.parentElement!;
      const slot = section.querySelector<HTMLElement>('[data-hero-slot]')!;
      const figure = section.querySelector<HTMLElement>('[data-hero-main]')!;
      const media = section.querySelector<HTMLElement>('[data-hero-media]')!;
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
  });

  return <span ref={marker} hidden />;
}
