import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { assets } from '@/lib/assets';
import { usePinnedSection, useReveals } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Icon } from '@/components/Icon';

const steps = home.rudraksha.steps;
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Pinned Rudraksha storytelling (reference: pinned product section).
 * Desktop: the stage pins while scroll scrubs through four chapters — each
 * image wipes away to reveal the next, the arch slowly scales/rotates and the
 * copy transitions. Mobile / reduced motion: an unpinned stacked sequence.
 */
export function RudrakshaStory() {
  const ref = useRef<HTMLElement>(null);
  usePinnedSection(ref, {
    trigger: '.rstory__pin-wrap',
    pin: '.rstory__pin',
    end: `+=${steps.length * 90}%`,
    build: (tl) => {
      const imgs = gsap.utils.toArray<HTMLElement>('.rstory__img');
      const copies = gsap.utils.toArray<HTMLElement>('.rstory__step');
      const counter = ref.current!.querySelector('.rstory__count-now')!;
      gsap.set(copies.slice(1), { autoAlpha: 0, y: 50 });
      gsap.set(imgs.slice(1), { scale: 1.18 });

      tl.to('.rstory__stage', { scale: 1.07, rotation: 3, duration: steps.length }, 0)
        .to('.rstory__copy', { y: -60, duration: steps.length }, 0)
        .fromTo('.rstory__bar span', { scaleX: 1 / steps.length }, { scaleX: 1, duration: steps.length - 0.5 }, 0);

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
        const idx = Math.min(steps.length - 1, Math.floor(tl.time() + 0.5));
        const txt = pad(idx + 1);
        if (counter.textContent !== txt) counter.textContent = txt;
      });
    },
  });
  // after the pin exists, so later triggers measure with its spacing
  useReveals(ref);

  return (
    <section className="rstory on-dark" ref={ref} aria-labelledby="rstory-title">
      <div className="container rstory__intro">
        <p className="eyebrow eyebrow--line">{home.rudraksha.eyebrow}</p>
        <h2 id="rstory-title" className="h2" data-reveal-text>
          The Rudraksham story
        </h2>
      </div>

      {/* Desktop: pinned sequence */}
      <div className="rstory__pin-wrap">
        <div className="rstory__pin">
          <div className="container rstory__grid">
            <div className="rstory__stage arch">
              {steps.map((s, i) => {
                const a = assets.story[s.key];
                return <img key={s.key} className="rstory__img" src={a.src} width={a.w} height={a.h} alt={i === 0 ? 'Natural Rudraksha beads held in cupped hands over a paddy field' : ''} loading="lazy" style={{ zIndex: steps.length - i }} />;
              })}
            </div>
            <div className="rstory__copy">
              <p className="rstory__count eyebrow" aria-hidden="true">
                Sacred beads · <span className="rstory__count-now">01</span> / {pad(steps.length)}
              </p>
              <div className="rstory__steps">
                {steps.map((s) => (
                  <article key={s.key} className="rstory__step">
                    <p className="eyebrow">{s.kicker}</p>
                    <h3 className="rstory__title">{s.title}</h3>
                    <p className="rstory__body">{s.body}</p>
                    <Link to={s.to} className="btn btn--light">
                      {s.cta} <Icon name="arrow" width={16} className="arrow" />
                    </Link>
                  </article>
                ))}
              </div>
              <div className="rstory__bar" aria-hidden="true">
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & reduced motion: stacked chapters */}
      <ol className="container rstory__list">
        {steps.map((s, i) => {
          const a = assets.story[s.key];
          return (
            <li key={s.key} className="rstory__item" data-reveal>
              <div className="rstory__item-img arch" data-reveal-image>
                <img src={a.src} width={a.w} height={a.h} alt="" loading="lazy" />
              </div>
              <p className="eyebrow">
                {pad(i + 1)} / {pad(steps.length)} · {s.kicker}
              </p>
              <h3 className="rstory__title">{s.title}</h3>
              <p className="rstory__body">{s.body}</p>
              <Link to={s.to} className="btn btn--light">
                {s.cta} <Icon name="arrow" width={16} className="arrow" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
