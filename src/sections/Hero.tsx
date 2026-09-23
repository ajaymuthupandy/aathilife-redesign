import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { site } from '@/data/site';
import { assets } from '@/lib/assets';
import { useGsapMatch, useTextReveal } from '@/animations/hooks';
import { gsap, EASE } from '@/animations/gsap';
import { Icon } from '@/components/Icon';

/**
 * Hero — reference behaviours: entrance reveal, image settle-scale, layered
 * parallax and scroll-linked content drift/fade. Imagery: original AathiLife
 * photography (Rudraksha in the paddy field, Karungali mala).
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useTextReveal(ref);

  useGsapMatch(ref, {
    motion: () => {
      const intro = gsap.timeline({ defaults: { ease: EASE.out } });
      intro
        .from('.hero__media-main', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 14px 14px)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .from('.hero__media-main img', { scale: 1.25, duration: 2.2, ease: EASE.out }, 0)
        .from('.hero__media-alt', { autoAlpha: 0, y: 60, duration: 1.4 }, 0.7)
        .from('[data-hero-fade]', { autoAlpha: 0, y: 36, duration: 1.1, stagger: 0.1 }, 0.45);
    },
    desktop: () => {
      const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1 };
      gsap.to('.hero__media-main img', { scale: 1.14, yPercent: 7, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__media-main', { yPercent: 10, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__media-alt', { yPercent: -45, rotate: -3, ease: 'none', scrollTrigger: st });
      // explicit start values: the route fade hides <main> while these are created, so implicit starts read as 0
      gsap.fromTo('.hero__content', { y: 0, autoAlpha: 1 }, { y: -150, autoAlpha: 0.12, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.hero__foot', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false, scrollTrigger: { ...st, end: '30% top' } });
    },
    mobile: () => {
      const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1 };
      gsap.to('.hero__media-main img', { scale: 1.12, yPercent: 6, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.hero__content', { y: 0, autoAlpha: 1 }, { y: -70, autoAlpha: 0.2, ease: 'none', scrollTrigger: st });
    },
  });

  const main = assets.story['rudraksha-field'];
  const alt = assets.story['karungali-mala'];

  return (
    <section className="hero on-dark" ref={ref} aria-labelledby="hero-title">
      <div className="hero__grain" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__content">
          <p className="eyebrow hero__eyebrow" data-hero-fade>
            {site.mantras.map((m, i) => (
              <span key={m}>
                {i > 0 && <i aria-hidden="true">·</i>}
                {m}
              </span>
            ))}
          </p>
          <h1 id="hero-title" className="display hero__title" data-reveal-text="now">
            {home.hero.title[0]} <em className="accent">{home.hero.title[1]}</em>
          </h1>
          <p className="hero__lead" data-hero-fade>
            {home.hero.lead}
          </p>
          <div className="hero__ctas" data-hero-fade>
            <Link to="/collections/all" className="btn btn--light-solid">
              Explore Aathi Life <Icon name="arrow" width={16} className="arrow" />
            </Link>
            <Link to="/pages/shop-categories" className="btn btn--light">
              Shop by category
            </Link>
          </div>
        </div>
        <div className="hero__visual" aria-hidden="true">
          <figure className="hero__media-main arch">
            {/* @ts-expect-error — lowercase attribute passes through in React 18 */}
            <img src={main.src} width={main.w} height={main.h} alt="" fetchpriority="high" decoding="async" />
          </figure>
          <figure className="hero__media-alt">
            <img src={alt.src} width={alt.w} height={alt.h} alt="" decoding="async" />
          </figure>
        </div>
      </div>
      <div className="container hero__foot" data-hero-fade>
        <ul>
          <li>
            <strong>{home.hero.stat}</strong>
          </li>
          {site.promises.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <span className="hero__scroll">
          Scroll <span />
        </span>
      </div>
    </section>
  );
}
