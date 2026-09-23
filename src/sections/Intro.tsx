import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home, about } from '@/data/content';
import { assets } from '@/lib/assets';
import { useGsapMatch, useReveals } from '@/animations/hooks';
import { gsap, SplitText } from '@/animations/gsap';
import { Icon } from '@/components/Icon';

/** Brand introduction — scroll-linked word illumination + founder portrait parallax. */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useGsapMatch(ref, {
    motion: () => {
      const split = SplitText.create('.intro__statement', { type: 'words', wordsClass: 'intro__word' });
      gsap.fromTo(
        split.words,
        { opacity: 0.16 },
        { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.intro__statement', start: 'top 80%', end: 'bottom 45%', scrub: true } },
      );
      return () => split.revert();
    },
  });
  const img = assets.editorial.founder;

  return (
    <section className="section intro" ref={ref} aria-labelledby="intro-title">
      <div className="container intro__grid">
        <div className="intro__text">
          <p className="eyebrow eyebrow--line">{home.intro.eyebrow}</p>
          <h2 id="intro-title" className="h2" data-reveal-text>
            {home.intro.title}
          </h2>
          <p className="intro__statement">{home.intro.body}</p>
          <div className="intro__meta" data-reveal>
            <p className="muted">{about.name.paragraphs[0]}</p>
            <Link to="/pages/about" className="link">
              {home.intro.cta} <Icon name="arrow" width={14} />
            </Link>
          </div>
        </div>
        <figure className="intro__figure">
          <div className="intro__frame arch" data-reveal-image>
            <img src={img.src} width={img.w} height={img.h} alt="Gokul Ram, founder of Aathilife and Aathiyoga, practising yoga among trees" loading="lazy" data-parallax="0.1" />
          </div>
          <figcaption data-reveal>
            <strong>{about.founder.name}</strong>
            <span>{about.founder.role}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
