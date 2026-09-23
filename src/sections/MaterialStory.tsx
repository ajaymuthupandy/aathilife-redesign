import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { materialNotes } from '@/data/taxonomy';
import { assets } from '@/lib/assets';
import { useGsapMatch, useReveals } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Icon } from '@/components/Icon';

/** Natural-material story: masked image reveals, differential parallax and a slow horizontal drift of the heading. */
export function MaterialStory() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useGsapMatch(ref, {
    desktop: () => {
      gsap.fromTo('.materials__drift', { xPercent: 8 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.utils.toArray<HTMLElement>('.material').forEach((el, i) => {
        gsap.fromTo(el, { y: 40 + (i % 3) * 50 }, { y: -(i % 3) * 40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    },
  });

  return (
    <section className="section materials" ref={ref} aria-labelledby="materials-title">
      <div className="materials__drift" aria-hidden="true">
        Karungali · Rudraksha · Sandalwood · Spatikam · Pyrite · Green Jade ·
      </div>
      <div className="container">
        <div className="materials__head">
          <p className="eyebrow eyebrow--line">From the earth, by hand</p>
          <h2 id="materials-title" className="h2" data-reveal-text>
            Sacred <em className="accent">materials</em>
          </h2>
          <p className="lead" data-reveal>
            Wood from old trees, beads from the Rudraksha tree, crystal, stone and metal — each material carries its own tradition. Photographed in the fields and gardens of Kanyakumari.
          </p>
        </div>
        <ul className="materials__grid">
          {home.materials.map((m, i) => {
            const a = assets.story[m.key];
            return (
              <li key={m.key} className={`material material--${i + 1}`}>
                <Link to={`/collections/${m.handle}`} className="material__link">
                  <span className="material__frame" data-reveal-image>
                    <img src={a.src} width={a.w} height={a.h} alt={`${m.title} — AathiLife`} loading="lazy" data-parallax="0.12" />
                  </span>
                  <span className="material__text" data-reveal>
                    <span className="material__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="material__title">{m.title}</span>
                    <span className="material__line">{materialNotes[m.handle] || m.line}</span>
                    <span className="link">
                      Shop {m.title} <Icon name="arrow" width={14} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
