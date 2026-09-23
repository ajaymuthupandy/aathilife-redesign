import { useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadJournal, useAsync } from '@/lib/catalog';
import { assets } from '@/lib/assets';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero, Loading } from '@/components/ui';
import { ArticleCard } from '@/sections/HomeExtras';

export default function JournalPage() {
  const { tag } = useParams();
  const { data } = useAsync(loadJournal, []);
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref, [!!data, tag]);
  const tags = useMemo(() => [...new Set((data?.articles || []).flatMap((a) => a.tags))], [data]);
  const list = (data?.articles || []).filter((a) => !tag || a.tags.includes(tag));
  useSeo({
    title: tag ? `Aathi Journal — ${tag.replace(/-/g, ' ')}` : 'Aathi Journal — Spiritual guides and product education',
    description: 'Spiritual guides and product education from Aathi Life — Karungali, Rudraksha, Spatikam, gemstones, sacred mats and traditional wellness.',
    path: tag ? `/blogs/aathi-journal/tagged/${tag}` : '/blogs/aathi-journal',
    image: list[0] ? assets.blog[list[0].handle]?.src : undefined,
    jsonLd: data ? { '@context': 'https://schema.org', '@type': 'Blog', name: 'Aathi Journal', url: 'https://aathilife.com/blogs/aathi-journal', blogPost: list.slice(0, 10).map((a) => ({ '@type': 'BlogPosting', headline: a.title, datePublished: a.published, url: `https://aathilife.com/blogs/aathi-journal/${a.handle}` })) } : undefined,
  });

  return (
    <div ref={ref}>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Blogs' }]} eyebrow="Aathi Journal" title={<>Spiritual guides &amp; <em className="accent">product education</em></>} lead="How our malas are made, how to choose and care for sacred materials, and the traditions behind them." />
      <section className="container section--tight">
        {tags.length > 0 && (
          <div className="chips chips--scroll" style={{ marginBottom: 48 }} role="navigation" aria-label="Journal topics">
            <Link className={`chip ${!tag ? 'is-active' : ''}`} to="/blogs/aathi-journal">
              All
            </Link>
            {tags.map((t) => (
              <Link key={t} className={`chip ${tag === t ? 'is-active' : ''}`} to={`/blogs/aathi-journal/tagged/${t}`}>
                {t.replace(/-/g, ' ')}
              </Link>
            ))}
          </div>
        )}
        {!data ? (
          <Loading />
        ) : (
          <ul className="journal-list" data-stagger>
            {list.map((a, i) => (
              <li key={a.handle} className={i === 0 && !tag ? 'is-lead' : ''}>
                <ArticleCard handle={a.handle} title={a.title} summary={a.summary} date={a.published} img={assets.blog[a.handle]} minutes={a.readMinutes} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
