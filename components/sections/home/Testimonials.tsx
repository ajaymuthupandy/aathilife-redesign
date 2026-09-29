'use client';
import { useRef } from 'react';
import { home } from '@/content/copy';
import { assets } from '@/lib/assets';
import { useMotion, useReveals } from '@/components/animations/hooks';
import { gsap, ScrollTrigger } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { SectionHead } from '@/components/ui/primitives';

/** Customer messages (WhatsApp screenshots from the live homepage) on a slow marquee that pauses on hover/focus. */
export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useMotion(ref, {
    motion: () => {
      const row = ref.current!.querySelector<HTMLElement>('[data-row]')!;
      // force3D keeps the row on its own compositor layer, so each tick only moves it (no repaint)
      const tween = gsap.to(row, { xPercent: -50, ease: 'none', duration: 70, repeat: -1, force3D: true, paused: true });
      // it only runs while on screen: off screen an endless tween keeps the ticker and paint busy on every frame
      let visible = false;
      let held = false;
      const sync = () => (visible && !held ? tween.play() : tween.pause());
      const st = ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onToggle: (self) => ((visible = self.isActive), sync()) });
      const pause = () => ((held = true), sync());
      const play = () => ((held = false), sync());
      row.addEventListener('mouseenter', pause);
      row.addEventListener('mouseleave', play);
      row.addEventListener('focusin', pause);
      row.addEventListener('focusout', play);
      return () => {
        st.kill();
        row.removeEventListener('mouseenter', pause);
        row.removeEventListener('mouseleave', play);
        row.removeEventListener('focusin', pause);
        row.removeEventListener('focusout', play);
      };
    },
  });

  const items = home.testimonials.map((t, i) => ({ ...t, img: assets.testimonials[i] }));
  const card = (t: (typeof items)[number], i: number, dup = false) => (
    <li key={`${dup ? 'd' : 'o'}${i}`} aria-hidden={dup || undefined} className={`${dup ? 'motion-reduce:hidden ' : ''}flex w-[280px] flex-none flex-col gap-4 rounded-panel bg-paper px-3.5 pt-3.5 pb-5 shadow-soft`}>
      {t.img && (
        <a
          href={t.img.src}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={dup ? -1 : undefined}
          aria-label={`Read full review from ${t.name} (image opens in new tab)`}
          className="relative block h-[300px] overflow-hidden rounded-card bg-paper-2"
        >
          <Img src={t.img.src} alt="" fill sizes="280px" className="object-top" />
        </a>
      )}
      <blockquote className="m-0 px-1.5">
        <p className="mb-2.5 font-display text-[1.35rem] leading-tight font-medium">“{t.quote}”</p>
        <footer className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{t.name}</footer>
      </blockquote>
    </li>
  );

  return (
    <section ref={ref} id="testimonials" aria-labelledby="testi-title" className="scroll-mt-header bg-paper-2 py-section">
      <div className="wrap">
        <SectionHead id="testi-title" eyebrow={home.testimonialsHead.eyebrow} title={home.testimonialsHead.title} body="Real messages from customers, shared on WhatsApp after their orders arrived." />
      </div>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto">
        <ul data-row className="flex w-max gap-5 py-2">
          {items.map((t, i) => card(t, i))}
          {items.map((t, i) => card(t, i, true))}
        </ul>
      </div>
    </section>
  );
}
