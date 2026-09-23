import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { zodiacSigns } from '@/data/taxonomy';
import { site } from '@/data/site';
import { useAsync, useCatalog, loadJournal } from '@/lib/catalog';
import { assets, categoryImage, collectionTitle } from '@/lib/assets';
import { formatDate } from '@/lib/format';
import { useReveals, useGsapMatch } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import faqs from '@/data/generated/faqs.json';
import { Img } from '@/components/Img';
import { Icon } from '@/components/Icon';
import { Accordion } from '@/components/Accordion';
import { SectionHead } from '@/components/ui';

/* ---------- Shop by category (live "Shop by Category" strip) ---------- */
const SHOP_BY = ['sabarimala-season-essentials', 'silver-925', 'panchaloha-impon', 'german-silver', 'copper', 'gold-plated', 'mala', 'bracelet', 'bangles', 'rings', 'anklets', 'pendant', 'special-mala'];

export function ShopByCategory() {
  const ref = useRef<HTMLElement>(null);
  const { catalog } = useCatalog();
  useReveals(ref, [!!catalog]);
  return (
    <section className="section section--tight shopby" ref={ref} aria-labelledby="shopby-title">
      <div className="container rail__head">
        <div>
          <p className="eyebrow eyebrow--line">Wearables & metals</p>
          <h2 id="shopby-title" className="h3" data-reveal-text>
            Shop by category
          </h2>
        </div>
        <Link to="/pages/shop-categories" className="link" data-reveal>
          View all <Icon name="arrow" width={14} />
        </Link>
      </div>
      <ul className="shopby__track" data-stagger>
        {SHOP_BY.map((h) => {
          const img = categoryImage(h, catalog);
          return (
            <li key={h}>
              <Link to={`/collections/${h}`} className="shopby__item">
                <span className="shopby__img">
                  <Img src={img?.src} alt="" sizes="160px" max={480} />
                </span>
                <span className="shopby__label">{collectionTitle(h, catalog)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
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
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  useReveals(ref);
  const go = (d: 1 | -1) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.85, behavior: 'smooth' });
  return (
    <section className="section section--tight campaigns" ref={ref} aria-labelledby="campaigns-title">
      <div className="container rail__head">
        <div>
          <p className="eyebrow eyebrow--line">Now at Aathi Life</p>
          <h2 id="campaigns-title" className="h3" data-reveal-text>
            Featured collections
          </h2>
        </div>
        <div className="rail__nav">
          <button type="button" className="icon-btn rail__btn" aria-label="Previous banner" onClick={() => go(-1)}>
            <Icon name="arrowLeft" />
          </button>
          <button type="button" className="icon-btn rail__btn" aria-label="Next banner" onClick={() => go(1)}>
            <Icon name="arrow" />
          </button>
        </div>
      </div>
      <ul className="campaigns__track" ref={track}>
        {assets.banners.map((b) => (
          <li key={b.name}>
            <Link to={BANNER_LINKS[b.name] || '/collections/all'} className="campaigns__item">
              <img src={b.src} width={b.w} height={b.h} alt={b.alt} loading="lazy" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Gokul Yog Recommends ---------- */
export function GokulPicks() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  return (
    <section className="section section--dark gokul" ref={ref} aria-labelledby="gokul-title">
      <div className="container">
        <SectionHead eyebrow={home.gokul.eyebrow} title={home.gokul.title} body={home.gokul.body} />
        <ul className="gokul__grid">
          {home.gokul.picks.map((p) => {
            const img = assets.editorial[p.image];
            return (
              <li key={p.title}>
                <Link to={p.to} className="gokul__card">
                  <span className="gokul__img" data-reveal-image>
                    <img src={img.src} width={img.w} height={img.h} alt="" loading="lazy" />
                  </span>
                  <span className="eyebrow">{p.kicker}</span>
                  <span className="gokul__title">{p.title}</span>
                  <span className="link">
                    Shop now <Icon name="arrow" width={14} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="gokul__yoga" data-reveal>
          <p>Aathiyoga transforms you from inside-out. Aathilife supports you from outside-in.</p>
          <Link to="/pages/yoga-classes" className="btn btn--light">
            Yoga Classes <Icon name="arrow" width={16} className="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Zodiac ---------- */
export function ZodiacGrid() {
  const ref = useRef<HTMLElement>(null);
  const { catalog } = useCatalog();
  useReveals(ref, [!!catalog]);
  return (
    <section className="section zodiac" ref={ref} aria-labelledby="zodiac-title">
      <div className="container">
        <SectionHead
          eyebrow="Shop by your rashi"
          title={
            <>
              Zodiac <em className="accent">collections</em>
            </>
          }
          action={
            <Link to="/collections/zodiac" className="link">
              View all <Icon name="arrow" width={14} />
            </Link>
          }
        />
        <ul className="zodiac__grid" data-stagger>
          {zodiacSigns.map((h) => {
            const img = assets.zodiac[h];
            const [en, ta] = collectionTitle(h, catalog).split(' (');
            return (
              <li key={h}>
                <Link to={`/collections/${h}`} className="zodiac__item">
                  <span className="zodiac__img">{img && <img src={img.src} width={img.w} height={img.h} alt="" loading="lazy" />}</span>
                  <span className="zodiac__name">{en}</span>
                  {ta && <span className="zodiac__ta">{ta.replace(')', '')}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */
export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useGsapMatch(ref, {
    motion: () => {
      const row = ref.current!.querySelector<HTMLElement>('.testi__row')!;
      const tween = gsap.to(row, { xPercent: -50, ease: 'none', duration: 70, repeat: -1 });
      const pause = () => tween.pause();
      const play = () => tween.play();
      row.addEventListener('mouseenter', pause);
      row.addEventListener('mouseleave', play);
      row.addEventListener('focusin', pause);
      row.addEventListener('focusout', play);
      return () => {
        row.removeEventListener('mouseenter', pause);
        row.removeEventListener('mouseleave', play);
        row.removeEventListener('focusin', pause);
        row.removeEventListener('focusout', play);
      };
    },
  });
  const items = home.testimonials.map((t, i) => ({ ...t, img: assets.testimonials[i] }));
  const card = (t: (typeof items)[number], i: number, dup = false) => (
    <li key={`${dup ? 'd' : 'o'}${i}`} className="testi__card" aria-hidden={dup || undefined}>
      {t.img && (
        <a href={t.img.src} target="_blank" rel="noopener noreferrer" className="testi__shot" tabIndex={dup ? -1 : undefined} aria-label={`Read full review from ${t.name} (image opens in new tab)`}>
          <img src={t.img.src} width={t.img.w} height={t.img.h} alt="" loading="lazy" />
        </a>
      )}
      <blockquote>
        <p>“{t.quote}”</p>
        <footer>{t.name}</footer>
      </blockquote>
    </li>
  );
  return (
    <section className="section section--stone testi" ref={ref} aria-labelledby="testi-title">
      <div className="container">
        <SectionHead eyebrow={home.testimonialsHead.eyebrow} title={home.testimonialsHead.title} body="Real messages from customers, shared on WhatsApp after their orders arrived." />
      </div>
      <div className="testi__viewport">
        <ul className="testi__row">
          {items.map((t, i) => card(t, i))}
          {items.map((t, i) => card(t, i, true))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Journal preview ---------- */
export function JournalPreview() {
  const ref = useRef<HTMLElement>(null);
  const { data } = useAsync(loadJournal, []);
  useReveals(ref, [!!data]);
  const articles = data?.articles.slice(0, 4) || [];
  return (
    <section className="section journal-preview" ref={ref} aria-labelledby="journal-title">
      <div className="container">
        <SectionHead
          eyebrow="Journal"
          title="Spiritual guides and product education"
          action={
            <Link to="/blogs/aathi-journal" className="link">
              Read all blogs <Icon name="arrow" width={14} />
            </Link>
          }
        />
        <ul className="journal-grid" data-stagger>
          {articles.map((a, i) => {
            const img = assets.blog[a.handle];
            return (
              <li key={a.handle} className={i === 0 ? 'is-lead' : ''}>
                <ArticleCard handle={a.handle} title={a.title} summary={a.summary} date={a.published} img={img} minutes={a.readMinutes} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function ArticleCard({ handle, title, summary, date, img, minutes }: { handle: string; title: string; summary: string; date: string; img?: { src: string; w: number; h: number }; minutes: number }) {
  return (
    <Link to={`/blogs/aathi-journal/${handle}`} className="article-card">
      <span className="article-card__img">{img ? <img src={img.src} width={img.w} height={img.h} alt="" loading="lazy" /> : <span className="img-missing">AathiLife</span>}</span>
      <span className="article-card__meta">
        {formatDate(date)} · {minutes} min read
      </span>
      <span className="article-card__title">{title}</span>
      <span className="article-card__summary">{summary}</span>
    </Link>
  );
}

/* ---------- FAQ preview + trust ---------- */
const PREVIEW_QS = ['What is Karungali Malai and its traditional use?', 'How to identify the original karungali?', 'How to use the karungali malai?', 'Is a certificate included?', 'When will my order arrive?', 'How do returns and refunds work?'];

export function FaqPreview() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  const all = (faqs as { title: string; items: { q: string; a: string }[] }[]).flatMap((g) => g.items);
  const items = PREVIEW_QS.map((q) => all.find((x) => x.q === q)).filter(Boolean) as { q: string; a: string }[];
  return (
    <section className="section faq-preview" ref={ref} aria-labelledby="faq-title">
      <div className="container faq-preview__grid">
        <div className="faq-preview__head">
          <p className="eyebrow eyebrow--line">Guidance</p>
          <h2 id="faq-title" className="h2" data-reveal-text>
            Frequently asked <em className="accent">questions</em>
          </h2>
          <p className="lead" data-reveal>
            Product guidance, traditional practices, delivery and order support.
          </p>
          <div className="faq-preview__actions" data-reveal>
            <Link to="/pages/faqs" className="btn btn--solid">
              View all FAQs <Icon name="arrow" width={16} className="arrow" />
            </Link>
            <a href={site.whatsapp} className="btn" target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" width={16} /> Ask on WhatsApp
            </a>
          </div>
        </div>
        <div data-reveal>
          <Accordion items={items.map((f) => ({ title: f.q, content: <p>{f.a}</p> }))} defaultOpen={0} />
        </div>
      </div>
      <div className="container">
        <ul className="trust" data-stagger>
          {home.trust.map((t) => (
            <li key={t.n}>
              <span className="trust__n">{t.n}</span>
              <h3 className="trust__title">{t.title}</h3>
              <p>{t.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
