'use client';
import { useRef } from 'react';
import { home, about } from '@/content/copy';
import { assets } from '@/lib/assets';
import { useMotion, useReveals } from '@/components/animations/hooks';
import { gsap, SCRUB, SplitText } from '@/components/animations/gsap';
import { Icon } from '@/components/ui/Icon';
import { Img } from '@/components/ui/Img';
import { TextLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/primitives';

/** Brand introduction — scroll-linked word illumination + founder portrait parallax. */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useMotion(ref, {
    motion: () => {
      const split = SplitText.create('[data-statement]', { type: 'words', aria: 'none' }); // words stay readable text: an aria-label is not allowed on <p>
      gsap.fromTo(split.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 45%', scrub: SCRUB.drift } });
      return () => split.revert();
    },
  });
  const img = assets.editorial.founder;

  return (
    <section ref={ref} aria-labelledby="intro-title" className="pt-[clamp(28px,3.5vw,56px)] pb-[clamp(16px,2.5vw,40px)]">
      <div className="wrap grid items-start gap-[clamp(40px,8vw,140px)] lg:grid-cols-[1.25fr_0.75fr] grid-cols-1">
        <div className="flex flex-col gap-7">
          <Eyebrow>{home.intro.eyebrow}</Eyebrow>
          <h2 id="intro-title" className="text-h2" data-reveal-text>
            {home.intro.title}
          </h2>
          <p data-statement className="m-0 max-w-[24ch] font-display text-[clamp(1.7rem,1.1rem+2.1vw,3.1rem)] leading-[1.18] font-medium tracking-[-0.015em] text-ink">
            {home.intro.body}
          </p>
          <div data-reveal className="grid grid-cols-1 items-end gap-4.5 border-t border-line pt-7 md:grid-cols-[minmax(0,36ch)_auto] md:gap-8">
            <p className="m-0 text-ink-2">{about.name.paragraphs[0]}</p>
            <TextLink href="/pages/about">
              {home.intro.cta} <Icon name="arrow" width={14} />
            </TextLink>
          </div>
        </div>
        <figure className="m-0 max-w-[420px] lg:max-w-none">
          <div data-reveal-image className="relative aspect-[3/4.2] overflow-hidden rounded-arch">
            <Img
              src={img.src}
              w={img.w}
              h={img.h}
              alt="Gokul Ram, founder of Aathilife and Aathiyoga, practising yoga among trees"
              sizes="(max-width: 1023px) 420px, 30vw"
              data-parallax="0.1"
              className="absolute top-[-9%] left-0 h-[118%] w-full object-cover"
            />
          </div>
          <figcaption data-reveal className="mt-4.5 flex flex-col gap-0.5 text-sm">
            <strong className="font-display text-[1.4rem] font-semibold">{about.founder.name}</strong>
            <span className="text-muted">{about.founder.role}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
