import Link from 'next/link';
import { about } from '@/content/copy';
import { assets } from '@/lib/assets';
import { buildMetadata } from '@/lib/seo';
import { PageMotion } from '@/components/sections/PageMotion';
import { Timeline } from '@/components/content/Timeline';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Breadcrumbs, Eyebrow, leadClass } from '@/components/ui/primitives';

export const metadata = buildMetadata({
  title: 'About AathiLife — Gokul Ram, Aathiyoga & the Aathi way of living',
  description:
    'AathiLife is a spiritual wellness brand founded by Gokul Ram, founder of Aathilife and Aathiyoga. With more than 25 years of experience in yoga, spirituality, and mindful living, the brand brings ancient wisdom into modern life.',
  path: '/pages/about',
  image: assets.editorial.founder.src,
});

const bodyText = 'max-w-[62ch] leading-[1.85] text-ink-2';

export default function AboutPage() {
  const { founder, yoga, wellness } = assets.editorial;
  return (
    <PageMotion>
      <header data-hero className="on-dark relative flex min-h-[88vh] items-end overflow-hidden bg-forest-deep text-on-dark">
        <div data-hero-img aria-hidden="true" className="absolute inset-0 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(20_32_25/0.3),rgb(20_32_25/0.92))] after:content-['']">
          <Img src={yoga.src} alt="" fill sizes="100vw" priority />
        </div>
        <div data-hero-text className="wrap relative flex flex-col gap-6 py-16">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
          <Eyebrow>{about.eyebrow}</Eyebrow>
          <h1 className="max-w-[16ch] text-h1" data-reveal-text="now">
            {about.title}
          </h1>
        </div>
      </header>

      <section className="wrap grid items-center gap-[clamp(40px,7vw,120px)] py-section lg:grid-cols-[0.8fr_1.2fr] grid-cols-1">
        <figure data-reveal-image className="relative m-0 aspect-[3/4.2] max-w-[420px] overflow-hidden rounded-arch lg:max-w-none">
          <Img src={founder.src} alt="Gokul Ram practising yoga, suspended from a tree branch in lotus posture" fill sizes="(max-width: 1023px) 420px, 38vw" />
        </figure>
        <div className="flex flex-col gap-4.5">
          <Eyebrow>{about.founder.eyebrow}</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            {about.founder.title}
          </h2>
          <p className="m-0 font-display text-[1.65rem] font-medium text-moss italic" data-reveal>
            {about.founder.subtitle}
          </p>
          {about.founder.paragraphs.map((p) => (
            <p key={p.slice(0, 24)} className={bodyText} data-reveal>
              {p}
            </p>
          ))}
          <p className="flex flex-col border-t border-line pt-4.5" data-reveal>
            <strong className="font-display text-[1.65rem] font-semibold">{about.founder.name}</strong>
            <span className="text-sm text-muted">{about.founder.role}</span>
          </p>
        </div>
      </section>

      <section className="bg-paper-2 py-section">
        <div className="wrap grid items-end gap-x-20 gap-y-6 lg:grid-cols-2 grid-cols-1">
          <Eyebrow className="lg:col-span-2">
            {about.name.eyebrow}
          </Eyebrow>
          <h2 className="text-[clamp(5rem,16vw,15rem)] leading-[0.9] text-wood italic" data-reveal-text>
            Aathi
          </h2>
          <div className="flex flex-col gap-3.5 leading-[1.85] text-ink-2">
            <h3 className="text-h3 text-ink" data-reveal>
              {about.name.title}
            </h3>
            {about.name.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} data-reveal>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap grid gap-[clamp(40px,7vw,120px)] py-section lg:grid-cols-2 grid-cols-1">
        <div className="flex flex-col gap-5.5">
          <Eyebrow>{about.wisdom.eyebrow}</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            {about.wisdom.title}
          </h2>
          <p className={leadClass} data-reveal>
            {about.wisdom.body}
          </p>
        </div>
        <ol className="border-t border-line" data-stagger>
          {about.wisdom.points.map((p, i) => (
            <li key={p} className="flex items-baseline gap-6 border-b border-line py-5.5 font-display text-[clamp(1.35rem,1.12rem+0.7vw,1.8rem)] leading-tight font-medium">
              <span className="font-sans text-xs font-semibold tracking-[0.2em] text-gold-ink">{String(i + 1).padStart(2, '0')}</span>
              {p}
            </li>
          ))}
        </ol>
      </section>

      <section className="on-dark bg-forest py-section text-on-dark">
        <div className="wrap grid items-center gap-[clamp(40px,7vw,120px)] lg:grid-cols-[1.2fr_0.8fr] grid-cols-1">
          <div className="flex flex-col gap-5.5">
            <Eyebrow>{about.vision.eyebrow}</Eyebrow>
            <h2 className="text-h2" data-reveal-text>
              {about.vision.title}
            </h2>
            <p className={leadClass} data-reveal>
              {about.vision.body}
            </p>
            <ul className="grid gap-3.5" data-stagger>
              {about.vision.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-on-dark-muted">
                  <Icon name="leaf" width={18} className="mt-1 flex-none text-gold-soft" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3.5 rounded-arch border border-line-light px-[clamp(28px,4vw,52px)] pt-[clamp(64px,8vw,110px)] pb-[clamp(28px,4vw,52px)] text-center" data-reveal>
            <Eyebrow className="justify-center">{about.ecosystem.eyebrow}</Eyebrow>
            <p className="m-0 font-display text-[clamp(2rem,1.5rem+1.5vw,3rem)] font-medium">{about.ecosystem.title}</p>
            {about.ecosystem.lines.map((l) => (
              <p key={l} className="m-0 font-display text-[1.35rem] text-on-dark-muted italic">
                {l}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-section">
        <div className="flex max-w-[900px] flex-col gap-5.5">
          <Eyebrow>{about.journey.eyebrow}</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            {about.journey.title}
          </h2>
          {about.journey.paragraphs.map((p) => (
            <p key={p.slice(0, 24)} className={leadClass} data-reveal>
              {p}
            </p>
          ))}
        </div>
        <div className="mt-[clamp(48px,6vw,88px)] grid gap-[clamp(20px,3vw,48px)] lg:grid-cols-2 grid-cols-1" data-stagger>
          {about.journey.pillars.map((p) => (
            <article key={p.title} className="rounded-panel bg-paper-2 p-[clamp(28px,3vw,44px)]">
              <h3 className="text-h3">{p.title}</h3>
              <p className="mt-4 leading-[1.85] text-ink-2">{p.body}</p>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-[clamp(40px,5vw,72px)] max-w-[34ch] text-center font-display text-[clamp(1.5rem,1.1rem+1.4vw,2.3rem)] leading-tight italic" data-reveal>
          {about.journey.together}
        </p>
      </section>

      <section className="bg-paper-2 py-section">
        <div className="wrap">
          <Eyebrow>{about.awards.eyebrow}</Eyebrow>
          <h2 className="mt-4.5 text-h2" data-reveal-text>
            {about.awards.title}
          </h2>
          <Timeline />
        </div>
      </section>

      <section className="on-dark relative flex min-h-[80vh] items-center overflow-hidden bg-forest-deep text-on-dark">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden after:absolute after:inset-0 after:bg-[linear-gradient(90deg,rgb(20_32_25/0.92),rgb(20_32_25/0.4))] after:content-['']">
          <Img src={wellness.src} w={wellness.w} h={wellness.h} alt="" sizes="100vw" data-parallax="0.14" className="absolute top-[-10%] left-0 h-[120%] w-full object-cover object-[center_30%]" />
        </div>
        <div className="wrap relative flex flex-col gap-5.5 py-24 [&>*]:max-w-[640px]">
          <Eyebrow>{about.closing.eyebrow}</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            {about.closing.title}
          </h2>
          <p className={leadClass} data-reveal>
            {about.closing.body}
          </p>
          <div className="flex flex-wrap gap-2.5" data-reveal>
            <Link href="/collections/all" className={buttonClass({ variant: 'lightSolid' })}>
              {about.closing.cta} <Arrow />
            </Link>
            <Link href="/pages/yoga-classes" className={buttonClass({ variant: 'light' })}>
              Yoga Classes
            </Link>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
