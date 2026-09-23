import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { assets } from '@/lib/assets';
import { useGsapMatch, useTextReveal } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Icon } from '@/components/Icon';

/** Full-viewport parallax statement (reference: large parallax section). */
export function ParallaxStatement() {
  const ref = useRef<HTMLElement>(null);
  useTextReveal(ref);
  useGsapMatch(ref, {
    motion: () => {
      const st = { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 1 };
      gsap.fromTo('.statement__bg', { yPercent: -10, scale: 1.04 }, { yPercent: 10, scale: 1.16, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.statement__text', { y: 80 }, { y: -80, ease: 'none', scrollTrigger: st });
    },
  });
  const img = assets.editorial.yoga;
  return (
    <section className="statement on-dark" ref={ref} aria-label="For a sacred life. For a peaceful life.">
      <div className="statement__bg" aria-hidden="true">
        <img src={img.src} width={img.w} height={img.h} alt="" loading="lazy" />
      </div>
      <div className="container statement__text">
        <p className="eyebrow">Aathi — the ancient source</p>
        <h2 className="display" data-reveal-text>
          {home.statement[0]}
          <br />
          <em className="accent">{home.statement[1]}</em>
        </h2>
        <Link to="/pages/about" className="btn btn--light">
          Our story <Icon name="arrow" width={16} className="arrow" />
        </Link>
      </div>
    </section>
  );
}
