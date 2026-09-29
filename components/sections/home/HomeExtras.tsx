import Link from 'next/link';
import faqs from '@/content/faqs.json';
import { home } from '@/content/copy';
import { site } from '@/content/site';
import { assets } from '@/lib/assets';
import type { Article, CollectionRef, FaqGroup, ImageRef } from '@/lib/types';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { Reveal } from '@/components/animations/Reveal';
import { ScrollRail } from '@/components/product/ScrollRail';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Accordion } from '@/components/ui/Accordion';
import { Arrow, buttonClass, TextLink, textLinkClass } from '@/components/ui/Button';
import { Accent, Eyebrow, leadClass, SectionHead } from '@/components/ui/primitives';
import { TrustList } from '@/components/content/TrustList';

/* ---------- Shop by category (the live "Shop by Category" strip) ---------- */
export function ShopByCategory({ items }: { items: (CollectionRef & { image: ImageRef | null })[] }) {
  return (
    <Reveal as="section" aria-labelledby="shopby-title" className="py-section-tight">
      <ScrollRail eyebrow="Wearables & metals" title="Shop by category" titleId="shopby-title" href="/pages/shop-categories" trackClass="auto-cols-[clamp(118px,28vw,160px)] lg:auto-cols-[clamp(118px,11vw,160px)]">
        {items.map((c) => (
          <Link key={c.handle} href={`/collections/${c.handle}`} className="group flex flex-col items-center gap-3 text-center">
            <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-paper-2 outline outline-offset-[5px] outline-line transition-[outline-color] duration-400 group-hover:outline-gold">
              <Img src={c.image?.src} alt="" fill sizes="160px" className="transition-transform duration-900 ease-silk group-hover:scale-107" />
            </span>
            <span className="text-sm leading-snug font-medium">{c.title}</span>
          </Link>
        ))}
      </ScrollRail>
    </Reveal>
  );
}

/* ---------- Divine collections (the live "Divine Collections" deity strip) ---------- */
export function DivineCollections({ items }: { items: (CollectionRef & { count: number; image: ImageRef | null })[] }) {
  if (!items.length) return null;
  return (
    <Reveal as="section" aria-labelledby="divine-title" className="py-section-tight">
      <ScrollRail
        eyebrow="Idols & devotion"
        title={
          <>
            Divine <Accent>collections</Accent>
          </>
        }
        titleId="divine-title"
        href="/collections/divine-collections"
        trackClass="auto-cols-[clamp(140px,40vw,190px)] lg:auto-cols-[clamp(150px,13vw,210px)]"
      >
        {items.map((c) => (
          <Link key={c.handle} href={`/collections/${c.handle}`} className="group flex flex-col items-center gap-3 text-center">
            <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-arch bg-paper-2 outline outline-offset-[5px] outline-line transition-[outline-color] duration-400 group-hover:outline-gold">
              <Img src={c.image?.src} alt="" fill sizes="(max-width: 1023px) 40vw, 210px" className="object-[50%_70%] transition-transform duration-900 ease-silk group-hover:scale-105" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-display text-[1.2rem] leading-tight font-semibold">{c.title}</span>
              <span className="text-2xs font-semibold tracking-[0.14em] text-muted uppercase">{c.count} pieces</span>
            </span>
          </Link>
        ))}
      </ScrollRail>
    </Reveal>
  );
}

/* ---------- Campaign banners (the live homepage hero slides, preserved) ---------- */
const BANNER_LINKS: Record<string, string> = {
  welcome: '/collections/all',
  'karungali-malai': '/collections/karungali-mala-sizes',
  'karungali-gemstone': '/collections/karungali',
  'zodiac-bracelets': '/collections/zodiac',
  'gift-box': '/collections/featured-products',
  'palm-cot': '/collections/cot',
  'seed-balls': '/products/seed-balls',
};

export function CampaignBanners() {
  return (
    <Reveal as="section" aria-labelledby="campaigns-title" className="py-section-tight">
      <ScrollRail eyebrow="Now at Aathi Life" title="Featured collections" titleId="campaigns-title" trackClass="auto-cols-[92vw] md:auto-cols-[min(1000px,84vw)]">
        {assets.banners.map((b) => (
          <Link key={b.name} href={BANNER_LINKS[b.name] || '/collections/all'} className="group relative block aspect-16/5 overflow-hidden rounded-panel bg-paper-2">
            <Img src={b.src} alt={b.alt} fill sizes="(max-width: 767px) 92vw, 1000px" className="transition-transform duration-1200 ease-silk group-hover:scale-103" />
          </Link>
        ))}
      </ScrollRail>
    </Reveal>
  );
}

/* ---------- Gokul Yog Recommends ---------- */
export function GokulPicks() {
  return (
    <Reveal as="section" aria-labelledby="gokul-title" className="on-dark bg-forest py-section text-on-dark">
      <div className="wrap">
        <SectionHead id="gokul-title" eyebrow={home.gokul.eyebrow} title={home.gokul.title} body={home.gokul.body} />
        <ul className="grid grid-cols-1 gap-[clamp(18px,2.4vw,40px)] md:grid-cols-3">
          {home.gokul.picks.map((p) => {
            const img = assets.editorial[p.image];
            return (
              <li key={p.title}>
                <Link href={p.href} className="group flex flex-col gap-3.5">
                  <span data-reveal-image className="relative block aspect-16/11 overflow-hidden rounded-card md:aspect-4/5">
                    <Img src={img.src} alt="" fill sizes="(max-width: 767px) 100vw, 33vw" className="transition-transform duration-1200 ease-silk group-hover:scale-105" />
                  </span>
                  <Eyebrow as="span">{p.kicker}</Eyebrow>
                  <span className="font-display text-[clamp(1.55rem,1.2rem+0.9vw,2rem)] leading-[1.1] font-medium">{p.title}</span>
                  <span className={textLinkClass('self-start')}>
                    Shop now <Icon name="arrow" width={14} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div data-reveal className="mt-[clamp(48px,6vw,88px)] flex flex-wrap items-center justify-between gap-6 border-t border-line-light pt-9">
          <p className="m-0 max-w-[36ch] font-display text-[clamp(1.45rem,1.1rem+1vw,2rem)] leading-tight italic">Aathiyoga transforms you from inside-out. Aathilife supports you from outside-in.</p>
          <Link href="/pages/yoga-classes" className={buttonClass({ variant: 'light' })}>
            Yoga Classes <Arrow />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

/* ---------- Zodiac ---------- */
export function ZodiacGrid({ signs }: { signs: CollectionRef[] }) {
  return (
    <Reveal as="section" aria-labelledby="zodiac-title" className="py-section">
      <div className="wrap">
        <SectionHead
          id="zodiac-title"
          eyebrow="Shop by your rashi"
          title={
            <>
              Zodiac <Accent>collections</Accent>
            </>
          }
          action={
            <TextLink href="/collections/zodiac">
              View all <Icon name="arrow" width={14} />
            </TextLink>
          }
        />
        <ul className="grid grid-cols-3 gap-x-3 gap-y-[clamp(18px,2vw,32px)] sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-[clamp(12px,1.6vw,24px)]" data-stagger>
          {signs.map((s) => {
            const img = assets.zodiac[s.handle];
            const [en, ta] = s.title.split(' (');
            return (
              <li key={s.handle}>
                <Link href={`/collections/${s.handle}`} className="group flex flex-col items-center gap-1 text-center">
                  <span className="relative mb-2.5 block aspect-square w-full overflow-hidden rounded-full bg-paper-2">
                    {img && <Img src={img.src} alt="" fill sizes="(max-width: 639px) 30vw, 16vw" className="transition-[scale] duration-900 ease-silk group-hover:scale-107" />}
                  </span>
                  <span className="font-display text-[1.1rem] leading-[1.1] font-semibold sm:text-[1.3rem]">{en}</span>
                  {ta && <span className="text-2xs font-semibold tracking-[0.14em] text-muted uppercase">{ta.replace(')', '')}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Reveal>
  );
}

/* ---------- Journal preview (asymmetric editorial grid) ---------- */
type JournalVariant = 'feature' | 'wide' | 'tile';

function JournalCard({ article: a, variant }: { article: Article; variant: JournalVariant }) {
  const img = assets.blog[a.handle];
  const feature = variant === 'feature';
  const wide = variant === 'wide';
  return (
    <Link
      href={`/blogs/aathi-journal/${a.handle}`}
      className={cn(
        'group relative isolate flex h-full overflow-hidden rounded-card bg-wood-deep text-on-dark',
        feature ? 'min-h-[clamp(360px,62vw,520px)] lg:min-h-0' : wide ? 'min-h-[clamp(300px,56vw,360px)] md:min-h-[260px] lg:min-h-0' : 'min-h-[clamp(300px,56vw,340px)] lg:min-h-0',
      )}
    >
      {/* the wide card keeps its photo in a left panel, zoomed onto the lower half (its cover has lettering up top) */}
      <span className={cn('absolute inset-0 -z-10 overflow-hidden', wide && 'md:right-[36%]')}>
        <Img
          src={img?.src || a.image}
          alt=""
          fill
          sizes={feature ? '(max-width: 1023px) 100vw, 48vw' : wide ? '(max-width: 767px) 100vw, 40vw' : '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 26vw'}
          className={cn(
            'transition-[scale] duration-1200 ease-silk',
            wide ? 'origin-[65%_100%] scale-[1.8] object-bottom group-hover:scale-[1.86] md:scale-[1.45] md:group-hover:scale-[1.52]' : 'group-hover:scale-105',
          )}
        />
      </span>
      {/* readability scrims: bottom-up everywhere; the wide card darkens to the right from md */}
      <span aria-hidden className={cn('absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/92 via-forest-deep/45 via-45% to-transparent to-75%', wide && 'from-wood-deep/95 via-wood-deep/55 md:hidden')} />
      {wide && <span aria-hidden className="absolute inset-0 -z-10 hidden bg-linear-to-r from-transparent from-28% via-wood-deep/85 via-50% to-wood-deep to-64% md:block" />}

      {feature && <span className="absolute top-[clamp(16px,2vw,24px)] left-[clamp(16px,2vw,24px)] inline-flex h-7 items-center rounded-sm bg-gold-ink px-3 text-2xs font-semibold tracking-[0.16em] text-on-dark uppercase">Featured</span>}

      <span className={cn('flex w-full items-end gap-4 self-end', feature ? 'p-[clamp(20px,2.4vw,32px)]' : 'p-[clamp(18px,1.8vw,24px)]', wide && 'md:ml-auto md:w-[52%] md:self-center md:pl-0')}>
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-2xs font-semibold tracking-[0.16em] text-on-dark/85 uppercase">
            {formatDate(a.published)} · {a.readMinutes} min read
          </span>
          <span className={cn('font-display leading-[1.08] font-medium', feature ? 'text-[clamp(1.9rem,1.3rem+1.6vw,2.75rem)]' : 'text-[clamp(1.45rem,1.2rem+0.7vw,1.85rem)]')}>{a.title}</span>
          <span className={cn('line-clamp-3 text-on-dark/90', feature ? 'mt-1 max-w-[46ch] text-sm leading-relaxed sm:text-base' : 'text-sm leading-snug')}>{a.summary}</span>
        </span>
        <span
          aria-hidden
          className={cn(
            'grid flex-none place-items-center rounded-full border border-on-dark/70 transition-colors duration-400 group-hover:border-on-dark group-hover:bg-on-dark group-hover:text-forest-deep',
            feature ? 'size-13' : 'size-11',
          )}
        >
          <Icon name="arrow" width={feature ? 20 : 17} className="transition-transform duration-500 ease-silk group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}

export function JournalPreview({ articles }: { articles: Article[] }) {
  const [feature, wide, ...tiles] = articles;
  if (!feature) return null;
  return (
    <Reveal as="section" aria-labelledby="journal-title" className="py-section">
      <div className="wrap">
        <div className="mb-[clamp(28px,3.6vw,48px)] grid items-end gap-5 text-center lg:grid-cols-[1fr_auto_1fr] lg:gap-8">
          <div className="flex flex-col items-center gap-3.5 lg:col-start-2">
            <Eyebrow>Journal</Eyebrow>
            <h2 id="journal-title" className="max-w-[20ch] text-h2 text-balance sm:max-w-none" data-reveal-text>
              Spiritual guides and product education
            </h2>
            <p className={cn(leadClass, 'max-w-[72ch] text-balance')} data-reveal>
              Explore stories, traditions and practical knowledge to live a more mindful and balanced life.
            </p>
          </div>
          <div className="justify-self-center pb-1.5 lg:justify-self-end" data-reveal>
            <TextLink href="/blogs/aathi-journal" className="whitespace-nowrap">
              Read all blogs <Icon name="arrow" width={14} />
            </TextLink>
          </div>
        </div>
        <ul
          className="grid grid-cols-1 gap-[clamp(12px,1.4vw,20px)] md:grid-cols-2 lg:h-[clamp(500px,40vw,600px)] lg:grid-cols-[48fr_52fr] lg:grid-rows-[2fr_3fr]"
          data-stagger
        >
          <li className="md:col-span-2 lg:col-span-1 lg:row-span-2">
            <JournalCard article={feature} variant="feature" />
          </li>
          {wide && (
            <li className="md:col-span-2 lg:col-span-1">
              <JournalCard article={wide} variant="wide" />
            </li>
          )}
          {tiles.length > 0 && (
            <li className="md:col-span-2 lg:col-span-1">
              <ul className="grid h-full grid-cols-1 gap-[clamp(12px,1.4vw,20px)] md:grid-cols-2">
                {tiles.slice(0, 2).map((a) => (
                  <li key={a.handle}>
                    <JournalCard article={a} variant="tile" />
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      </div>
    </Reveal>
  );
}

/* ---------- FAQ preview + trust ---------- */
const PREVIEW_QS = ['What is Karungali Malai and its traditional use?', 'How to identify the original karungali?', 'How to use the karungali malai?', 'Is a certificate included?', 'When will my order arrive?', 'How do returns and refunds work?'];

export function FaqPreview() {
  const all = (faqs as FaqGroup[]).flatMap((g) => g.items);
  const items = PREVIEW_QS.map((q) => all.find((x) => x.q === q)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <Reveal as="section" aria-labelledby="faq-title" className="py-section">
      <div className="wrap grid items-start gap-[clamp(40px,7vw,120px)] lg:grid-cols-[0.8fr_1.2fr] grid-cols-1">
        <div className="flex flex-col gap-5.5 lg:sticky lg:top-[calc(var(--spacing-header)+32px)]">
          <Eyebrow>Guidance</Eyebrow>
          <h2 id="faq-title" className="text-h2" data-reveal-text>
            Frequently asked <Accent>questions</Accent>
          </h2>
          <p className={leadClass} data-reveal>
            Product guidance, traditional practices, delivery and order support.
          </p>
          <div className="flex flex-wrap gap-2.5" data-reveal>
            <Link href="/pages/faqs" className={buttonClass({ variant: 'solid' })}>
              View all FAQs <Arrow />
            </Link>
            <a href={site.whatsapp} className={buttonClass()} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" width={16} /> Ask on WhatsApp
            </a>
          </div>
        </div>
        <div data-reveal>
          <Accordion items={items.map((f) => ({ title: f.q, content: <p>{f.a}</p> }))} defaultOpen={0} />
        </div>
      </div>
      <div className="wrap">
        <TrustList className="mt-[clamp(48px,6vw,88px)]" />
      </div>
    </Reveal>
  );
}
