import Link from 'next/link';
import { about, yoga } from '@/content/copy';
import { site } from '@/content/site';
import { assets } from '@/lib/assets';
import { buildMetadata } from '@/lib/seo';
import { PageMotion } from '@/components/sections/PageMotion';
import { Timeline } from '@/components/content/Timeline';
import { Img } from '@/components/ui/Img';
import { Icon, type IconName } from '@/components/ui/Icon';
import { buttonClass } from '@/components/ui/Button';
import { Accent, Breadcrumbs, Eyebrow, leadClass } from '@/components/ui/primitives';

export const metadata = buildMetadata({
  title: 'Yoga Classes — Aathiyoga with Gokul Ram',
  description: 'Online Hatha and Ashtanga Vinyasa yoga classes with Aathiyoga — asanas, pranayama, kriya, meditation and therapy. Group and individual programmes, one-hour group classes.',
  path: '/pages/yoga-classes',
  image: assets.editorial.founder.src,
});

/** Yoga Classes — Aathiyoga with Gokul Ram (the live nav links to gokulyog.com; its content is preserved here). */
export default function YogaPage() {
  const { founder, yoga: yogaImg } = assets.editorial;
  const links: { icon: IconName; label: string; href: string; external?: boolean; internal?: boolean }[] = [
    { icon: 'external', label: 'gokulyog.com — courses, videos & enrolment', href: site.yogaUrl, external: true },
    { icon: 'phone', label: `Yoga hotline ${yoga.contact.hotline}`, href: yoga.contact.hotlineHref },
    { icon: 'whatsapp', label: `WhatsApp ${site.whatsappLabel}`, href: site.whatsapp, external: true },
    { icon: 'leaf', label: 'Shop meditation & yoga mats', href: '/collections/mats', internal: true },
  ];
  const rowClass = 'flex items-center gap-4 border-b border-line py-5 font-display text-[1.4rem] leading-snug font-medium transition-[padding,color] duration-400 ease-silk hover:pl-2 hover:text-forest [&>svg]:flex-none [&>svg]:text-gold-ink';

  return (
    <PageMotion>
      <header data-hero className="on-dark relative flex min-h-[92vh] items-end overflow-hidden bg-forest-deep text-on-dark">
        <div
          data-hero-img
          aria-hidden="true"
          className="absolute inset-0 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(20_32_25/0.2),rgb(20_32_25/0.92)_65%)] after:content-[''] lg:left-[42%] lg:after:bg-[linear-gradient(90deg,var(--color-forest-deep)_0%,rgb(20_32_25/0.2)_45%,rgb(20_32_25/0)_100%)]"
        >
          <Img src={founder.src} alt="" fill sizes="(max-width: 1023px) 100vw, 58vw" priority className="object-[center_30%]" />
        </div>
        <div data-hero-text className="wrap relative flex flex-col gap-5.5 py-18">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Yoga Classes' }]} />
          <div className="flex max-w-[620px] flex-col gap-5.5">
            <Eyebrow>{yoga.eyebrow}</Eyebrow>
            <h1 className="text-h1" data-reveal-text="now">
              {yoga.title}
            </h1>
            <p className={leadClass} data-reveal>
              {yoga.lead}
            </p>
            <div className="flex flex-wrap gap-2.5" data-reveal>
              <a href={site.yogaUrl} className={buttonClass({ variant: 'lightSolid' })} target="_blank" rel="noopener noreferrer">
                Explore courses on Gokul Yog <Icon name="external" width={16} />
              </a>
              <a href={site.whatsapp} className={buttonClass({ variant: 'light' })} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" width={16} /> Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </header>

      <section className="wrap grid gap-[clamp(40px,7vw,120px)] py-section lg:grid-cols-2 grid-cols-1">
        <div className="flex flex-col gap-5">
          <Eyebrow>Welcome to Aathi yoga</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            Dive into the world of <Accent>health &amp; fitness</Accent>
          </h2>
        </div>
        <div className="flex flex-col gap-5 leading-[1.85] text-ink-2">
          <p className="text-md" data-reveal>
            {yoga.welcome}
          </p>
          <p data-reveal>{yoga.studio}</p>
          <p className="border-l border-gold pl-6 font-display text-[1.55rem] leading-snug text-ink italic" data-reveal>
            {yoga.community}
            <span className="mt-3 block font-sans text-xs font-semibold tracking-label text-muted not-italic uppercase">— {about.founder.name}</span>
          </p>
        </div>
      </section>

      <section className="on-dark bg-forest py-section text-on-dark">
        <div className="wrap">
          <Eyebrow>The practice</Eyebrow>
          <h2 className="mt-4.5 text-h2" data-reveal-text>
            What you will learn
          </h2>
          <ol className="mt-[clamp(40px,5vw,72px)] grid grid-cols-1 gap-px bg-line-light xs:grid-cols-2 lg:grid-cols-4" data-stagger>
            {yoga.practices.map((p, i) => (
              <li key={p.title} className="bg-forest px-5 py-7 lg:px-7 lg:py-10 lg:first:pl-0">
                <span className="text-xs font-semibold tracking-[0.2em] text-gold-soft">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3.5 mb-2.5 text-h3">{p.title}</h3>
                <p className="m-0 text-on-dark-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap grid items-center gap-[clamp(40px,6vw,100px)] py-section lg:grid-cols-[0.8fr_1.2fr] grid-cols-1">
        <figure data-reveal-image className="relative m-0 aspect-3/4 max-w-[420px] overflow-hidden rounded-arch lg:max-w-none">
          <Img src={yogaImg.src} alt="" fill sizes="(max-width: 1023px) 420px, 38vw" />
        </figure>
        <div>
          <Eyebrow>{about.awards.eyebrow}</Eyebrow>
          <h2 className="mt-4.5 text-h2" data-reveal-text>
            {about.awards.title}
          </h2>
          <Timeline compact />
        </div>
      </section>

      <section className="bg-paper-2 py-section">
        <div className="wrap grid gap-x-[clamp(40px,6vw,100px)] gap-y-8 lg:grid-cols-2 grid-cols-1">
          <div className="flex flex-col gap-5">
            <Eyebrow>Join a class</Eyebrow>
            <h2 className="text-h2" data-reveal-text>
              Aathiyoga transforms you from inside-out.
            </h2>
            <p className={leadClass} data-reveal>
              Classes are online, for groups and individuals. Contact the Aathiyoga team for schedules and enrolment.
            </p>
          </div>
          <ul className="border-t border-line-strong" data-stagger>
            {links.map((l) => (
              <li key={l.label}>
                {l.internal ? (
                  <Link href={l.href} className={rowClass}>
                    <Icon name={l.icon} width={20} /> <span>{l.label}</span>
                  </Link>
                ) : (
                  <a href={l.href} className={rowClass} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <Icon name={l.icon} width={20} /> <span>{l.label}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm text-ink-2 lg:col-span-2">{yoga.contact.hours} (as published on gokulyog.com)</p>
        </div>
      </section>
    </PageMotion>
  );
}
