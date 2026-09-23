import { Fragment, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import faqs from '@/data/generated/faqs.json';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero } from '@/components/ui';
import { Accordion } from '@/components/Accordion';
import { Icon } from '@/components/Icon';

type Group = { title: string; items: { q: string; a: string }[] };
const groups = faqs as Group[];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Phrases in the store's FAQ copy that link elsewhere on the live site. */
const LINKS: [RegExp, string][] = [
  [/Read the shipping policy/, '/policies/shipping-policy'],
  [/Read the full return and refund policy/, '/pages/refund-policy'],
  [/Read our story/, '/pages/about'],
  [/Explore AathiLife/, '/pages/about'],
  [/contact our team/, '/pages/contact'],
  [/our support form/, '/pages/support'],
  [/Yoga Classes/, '/pages/yoga-classes'],
  [/support@aathilife\.com/, 'mailto:support@aathilife.com'],
  [/\+91 88703 01518/, 'tel:+918870301518'],
];

function linkify(text: string): ReactNode {
  const out: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    let best: { i: number; len: number; to: string } | null = null;
    for (const [re, to] of LINKS) {
      const m = re.exec(rest);
      if (m && (!best || m.index < best.i)) best = { i: m.index, len: m[0].length, to };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    out.push(rest.slice(0, best.i));
    const label = rest.slice(best.i, best.i + best.len);
    out.push(
      best.to.startsWith('/') ? (
        <Link key={key++} to={best.to}>
          {label}
        </Link>
      ) : (
        <a key={key++} href={best.to}>
          {label}
        </a>
      ),
    );
    rest = rest.slice(best.i + best.len);
  }
  return out.map((n, i) => <Fragment key={`f${i}`}>{n}</Fragment>);
}

export default function FaqsPage() {
  const ref = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  useReveals(ref);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, items: g.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(t)) })).filter((g) => g.items.length);
  }, [q]);

  useSeo({
    title: 'Frequently Asked Questions — Karungali, Rudraksha, orders & delivery',
    description: 'Explore product guidance, traditional practices, delivery and order support from AathiLife — Karungali, Rudraksha, Tulsi, authenticity, care, shipping, COD and returns.',
    path: '/pages/faqs',
    jsonLd: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: groups.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  });

  return (
    <div ref={ref}>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'FAQs' }]}
        eyebrow="Guidance"
        title="Frequently Asked Questions"
        lead={
          <>
            Explore product guidance, traditional practices, delivery and order support. Need a hand? <Link to="/pages/contact">Talk to our team</Link>.
          </>
        }
      >
        <div className="faq-search" data-reveal>
          <Icon name="search" width={18} />
          <label htmlFor="faq-q" className="sr-only">
            Search questions
          </label>
          <input id="faq-q" type="search" className="input" placeholder="Search questions — e.g. Karungali, COD, returns" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </PageHero>
      <section className="container section--tight faq-layout">
        <nav className="faq-nav" aria-label="FAQ topics">
          <p className="eyebrow">Topics</p>
          <ul>
            {groups.map((g) => (
              <li key={g.title}>
                <a href={`#${slug(g.title)}`}>
                  {g.title} <span>{g.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="faq-groups">
          {filtered.length === 0 && <p className="muted">No questions match “{q}”. Try another word, or ask us on WhatsApp.</p>}
          {filtered.map((g) => (
            <section key={g.title + q} id={slug(g.title)} className="faq-group" aria-labelledby={`h-${slug(g.title)}`}>
              <h2 id={`h-${slug(g.title)}`} className="h3" data-reveal>
                {g.title}
              </h2>
              <Accordion items={g.items.map((f) => ({ title: f.q, content: <p>{linkify(f.a)}</p> }))} single={false} />
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
