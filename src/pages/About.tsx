import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { about } from '@/data/content';
import { assets } from '@/lib/assets';
import { useSeo } from '@/lib/seo';
import { useGsapMatch, useReveals } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Breadcrumbs } from '@/components/ui';
import { Icon } from '@/components/Icon';

export default function AboutPage() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useGsapMatch(ref, {
    desktop: () => {
      gsap.fromTo('.about-hero__img img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.about-hero__text', { y: -80, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } });
    },
  });
  useSeo({
    title: 'About AathiLife — Gokul Ram, Aathiyoga & the Aathi way of living',
    description:
      'AathiLife is a spiritual wellness brand founded by Gokul Ram, founder of Aathilife and Aathiyoga. With more than 25 years of experience in yoga, spirituality, and mindful living, the brand brings ancient wisdom into modern life.',
    path: '/pages/about',
    image: assets.editorial.founder.src,
  });
  const { founder, yoga, wellness } = assets.editorial;

  return (
    <div ref={ref} className="about">
      <header className="about-hero on-dark">
        <div className="about-hero__img" aria-hidden="true">
          <img src={yoga.src} width={yoga.w} height={yoga.h} alt="" />
        </div>
        <div className="container about-hero__text">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About' }]} />
          <p className="eyebrow eyebrow--line">{about.eyebrow}</p>
          <h1 className="h1" data-reveal-text="now">
            {about.title}
          </h1>
        </div>
      </header>

      <section className="section container about-founder">
        <figure className="about-founder__img arch" data-reveal-image>
          <img src={founder.src} width={founder.w} height={founder.h} alt="Gokul Ram practising yoga, suspended from a tree branch in lotus posture" loading="lazy" />
        </figure>
        <div className="about-founder__text">
          <p className="eyebrow eyebrow--line">{about.founder.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.founder.title}
          </h2>
          <p className="about__sub" data-reveal>
            {about.founder.subtitle}
          </p>
          {about.founder.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} className="about__p" data-reveal>
              {p}
            </p>
          ))}
          <p className="about__sign" data-reveal>
            <strong>{about.founder.name}</strong>
            <span>{about.founder.role}</span>
          </p>
        </div>
      </section>

      <section className="section section--stone">
        <div className="container about-name">
          <p className="eyebrow eyebrow--line">{about.name.eyebrow}</p>
          <h2 className="display about-name__word" data-reveal-text>
            Aathi
          </h2>
          <div className="about-name__body">
            <h3 className="h3" data-reveal>
              {about.name.title}
            </h3>
            {about.name.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} data-reveal>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="section container about-wisdom">
        <div>
          <p className="eyebrow eyebrow--line">{about.wisdom.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.wisdom.title}
          </h2>
          <p className="lead" data-reveal>
            {about.wisdom.body}
          </p>
        </div>
        <ol className="about-points" data-stagger>
          {about.wisdom.points.map((p, i) => (
            <li key={p}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {p}
            </li>
          ))}
        </ol>
      </section>

      <section className="section section--dark">
        <div className="container about-vision">
          <div>
            <p className="eyebrow eyebrow--line">{about.vision.eyebrow}</p>
            <h2 className="h2" data-reveal-text>
              {about.vision.title}
            </h2>
            <p className="lead" data-reveal>
              {about.vision.body}
            </p>
            <ul className="about-vision__list" data-stagger>
              {about.vision.points.map((p) => (
                <li key={p}>
                  <Icon name="leaf" width={18} /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="about-eco" data-reveal>
            <p className="eyebrow">{about.ecosystem.eyebrow}</p>
            <p className="about-eco__title">{about.ecosystem.title}</p>
            {about.ecosystem.lines.map((l) => (
              <p key={l} className="about-eco__line">
                {l}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="section container about-journey">
        <div className="about-journey__head">
          <p className="eyebrow eyebrow--line">{about.journey.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.journey.title}
          </h2>
          {about.journey.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} className="lead" data-reveal>
              {p}
            </p>
          ))}
        </div>
        <div className="about-journey__pillars" data-stagger>
          {about.journey.pillars.map((p) => (
            <article key={p.title}>
              <h3 className="h3">{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
        <p className="about-journey__together" data-reveal>
          {about.journey.together}
        </p>
      </section>

      <section className="section section--stone">
        <div className="container">
          <p className="eyebrow eyebrow--line">{about.awards.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.awards.title}
          </h2>
          <ol className="timeline" data-stagger>
            {about.awards.items.map((a) => (
              <li key={a.title}>
                <span className="timeline__year">{a.year}</span>
                <div>
                  <h3 className="h4">{a.title}</h3>
                  <p>{a.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-close on-dark">
        <div className="about-close__img" aria-hidden="true">
          <img src={wellness.src} width={wellness.w} height={wellness.h} alt="" loading="lazy" data-parallax="0.14" />
        </div>
        <div className="container about-close__text">
          <p className="eyebrow">{about.closing.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.closing.title}
          </h2>
          <p className="lead" data-reveal>
            {about.closing.body}
          </p>
          <div className="about-close__ctas" data-reveal>
            <Link to="/collections/all" className="btn btn--light-solid">
              {about.closing.cta} <Icon name="arrow" width={16} className="arrow" />
            </Link>
            <Link to="/pages/yoga-classes" className="btn btn--light">
              Yoga Classes
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
