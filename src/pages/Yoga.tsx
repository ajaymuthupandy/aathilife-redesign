import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { yoga, about } from '@/data/content';
import { site } from '@/data/site';
import { assets } from '@/lib/assets';
import { useSeo } from '@/lib/seo';
import { useGsapMatch, useReveals } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Breadcrumbs } from '@/components/ui';
import { Icon } from '@/components/Icon';

/** Yoga Classes — Aathiyoga with Gokul Ram (the live nav links to gokulyog.com; content preserved here). */
export default function YogaPage() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useGsapMatch(ref, {
    motion: () => {
      gsap.fromTo('.yoga-hero__img img', { scale: 1.12, yPercent: -4 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.yoga-hero', start: 'top top', end: 'bottom top', scrub: true } });
    },
  });
  useSeo({
    title: 'Yoga Classes — Aathiyoga with Gokul Ram',
    description: 'Online Hatha and Ashtanga Vinyasa yoga classes with Aathiyoga — asanas, pranayama, kriya, meditation and therapy. Group and individual programmes, one-hour group classes.',
    path: '/pages/yoga-classes',
    image: assets.editorial.founder.src,
  });
  const { founder, yoga: yogaImg } = assets.editorial;

  return (
    <div ref={ref}>
      <header className="yoga-hero on-dark">
        <div className="yoga-hero__img" aria-hidden="true">
          <img src={founder.src} width={founder.w} height={founder.h} alt="" />
        </div>
        <div className="container yoga-hero__text">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Yoga Classes' }]} />
          <p className="eyebrow eyebrow--line">{yoga.eyebrow}</p>
          <h1 className="h1" data-reveal-text="now">
            {yoga.title}
          </h1>
          <p className="lead" data-reveal>
            {yoga.lead}
          </p>
          <div className="auth__actions" data-reveal>
            <a href={site.yogaUrl} className="btn btn--light-solid" target="_blank" rel="noopener noreferrer">
              Explore courses on Gokul Yog <Icon name="external" width={16} />
            </a>
            <a href={site.whatsapp} className="btn btn--light" target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" width={16} /> Enquire on WhatsApp
            </a>
          </div>
        </div>
      </header>

      <section className="section container yoga-welcome">
        <div>
          <p className="eyebrow eyebrow--line">Welcome to Aathi yoga</p>
          <h2 className="h2" data-reveal-text>
            Dive into the world of <em className="accent">health &amp; fitness</em>
          </h2>
        </div>
        <div>
          <p className="lead" data-reveal>
            {yoga.welcome}
          </p>
          <p data-reveal>{yoga.studio}</p>
          <p className="yoga-welcome__quote" data-reveal>
            {yoga.community}
            <span>— {about.founder.name}</span>
          </p>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <p className="eyebrow eyebrow--line">The practice</p>
          <h2 className="h2" data-reveal-text>
            What you will learn
          </h2>
          <ol className="practices" data-stagger>
            {yoga.practices.map((p, i) => (
              <li key={p.title}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3">{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section container yoga-awards">
        <figure className="arch" data-reveal-image>
          <img src={yogaImg.src} width={yogaImg.w} height={yogaImg.h} alt="" loading="lazy" />
        </figure>
        <div>
          <p className="eyebrow eyebrow--line">{about.awards.eyebrow}</p>
          <h2 className="h2" data-reveal-text>
            {about.awards.title}
          </h2>
          <ol className="timeline timeline--compact" data-stagger>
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

      <section className="section section--stone">
        <div className="container yoga-cta">
          <div>
            <p className="eyebrow eyebrow--line">Join a class</p>
            <h2 className="h2" data-reveal-text>
              Aathiyoga transforms you from inside-out.
            </h2>
            <p className="lead" data-reveal>
              Classes are online, for groups and individuals. Contact the Aathiyoga team for schedules and enrolment.
            </p>
          </div>
          <ul className="yoga-cta__list" data-stagger>
            <li>
              <a href={site.yogaUrl} target="_blank" rel="noopener noreferrer">
                <Icon name="external" width={20} /> <span>gokulyog.com — courses, videos & enrolment</span>
              </a>
            </li>
            <li>
              <a href={yoga.contact.hotlineHref}>
                <Icon name="phone" width={20} /> <span>Yoga hotline {yoga.contact.hotline}</span>
              </a>
            </li>
            <li>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" width={20} /> <span>WhatsApp {site.whatsappLabel}</span>
              </a>
            </li>
            <li>
              <Link to="/collections/mats">
                <Icon name="leaf" width={20} /> <span>Shop meditation & yoga mats</span>
              </Link>
            </li>
          </ul>
          <p className="small muted">{yoga.contact.hours} (as published on gokulyog.com)</p>
        </div>
      </section>
    </div>
  );
}
