'use client';
import Link from 'next/link';
import { Fragment, useMemo, useState, type ReactNode } from 'react';
import type { FaqGroup } from '@/lib/types';
import { Accordion } from '@/components/ui/Accordion';
import { Icon } from '@/components/ui/Icon';
import { controlClass } from '@/components/ui/Field';
import { Eyebrow } from '@/components/ui/primitives';

export const faqSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
        <Link key={key++} href={best.to}>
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

/** Searchable FAQ with topic navigation; every answer stays in the DOM for search engines. */
export function FaqBrowser({ groups }: { groups: FaqGroup[] }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, items: g.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(t)) })).filter((g) => g.items.length);
  }, [q, groups]);
  const count = filtered.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="relative mb-12 max-w-[560px]">
        <Icon name="search" width={18} className="absolute top-1/2 left-4.5 -translate-y-1/2 text-muted" />
        <label htmlFor="faq-q" className="sr-only">
          Search questions
        </label>
        <input id="faq-q" type="search" className={controlClass('rounded-full pl-12')} placeholder="Search questions — e.g. Karungali, COD, returns" value={q} onChange={(e) => setQ(e.target.value)} />
        <p className="sr-only" role="status">
          {q.trim() ? `${count} matching questions` : ''}
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-[clamp(32px,6vw,100px)] pb-section lg:grid-cols-[260px_1fr]">
        <nav aria-label="FAQ topics" className="lg:sticky lg:top-[calc(var(--spacing-header)+24px)]">
          <Eyebrow>Topics</Eyebrow>
          <ul className="mt-3.5 grid gap-0.5">
            {groups.map((g) => (
              <li key={g.title}>
                <a href={`#${faqSlug(g.title)}`} className="flex justify-between gap-3 border-b border-line py-2.5 text-sm font-medium text-ink-2 hover:text-forest">
                  {g.title} <span className="text-muted">{g.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-[clamp(48px,6vw,88px)]">
          {filtered.length === 0 && <p className="text-ink-2">No questions match “{q}”. Try another word, or ask us on WhatsApp.</p>}
          {filtered.map((g) => (
            <section key={g.title + q} id={faqSlug(g.title)} aria-labelledby={`h-${faqSlug(g.title)}`} className="scroll-mt-[calc(var(--spacing-header)+24px)]">
              <h2 id={`h-${faqSlug(g.title)}`} className="mb-4.5 text-h3">
                {g.title}
              </h2>
              <Accordion single={false} items={g.items.map((f) => ({ title: f.q, content: <p className="[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-3">{linkify(f.a)}</p> }))} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
