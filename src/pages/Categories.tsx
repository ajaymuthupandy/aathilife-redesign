import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryGroups } from '@/data/taxonomy';
import { useCatalog } from '@/lib/catalog';
import { categoryImage, collectionTitle } from '@/lib/assets';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero } from '@/components/ui';
import { Img } from '@/components/Img';
import { Icon } from '@/components/Icon';

/** /pages/shop-categories — the complete category directory, grouped as on the live site. */
export default function CategoriesPage() {
  const { catalog } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('all');
  useReveals(ref, [!!catalog]);
  useSeo({
    title: 'Shop Categories',
    description: 'Browse authentic spiritual products by sacred material, purpose, tradition, and everyday use — Karungali, Rudraksham, gemstones, silver, Panchaloha, idols, zodiac and more.',
    path: '/pages/shop-categories',
  });

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return categoryGroups
      .filter((g) => group === 'all' || g.key === group)
      .map((g) => ({ ...g, items: g.items.filter((h) => (!catalog || catalog.collectionByHandle.get(h)?.p.length) && (!t || collectionTitle(h, catalog).toLowerCase().includes(t))) }))
      .filter((g) => g.items.length);
  }, [q, group, catalog]);

  // remaining store collections not in any group — nothing is left unreachable
  const others = useMemo(() => {
    if (!catalog) return [];
    const grouped = new Set(categoryGroups.flatMap((g) => g.items));
    return catalog.collections.filter((c) => !grouped.has(c.handle) && c.p.length && c.handle !== 'frontpage').sort((a, b) => a.title.localeCompare(b.title));
  }, [catalog]);

  return (
    <div ref={ref}>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} eyebrow="AathiLife Collections" title="Shop Categories" lead="Browse authentic spiritual products by sacred material, purpose, tradition, and everyday use.">
        <div className="faq-search" data-reveal>
          <Icon name="search" width={18} />
          <label htmlFor="cat-q" className="sr-only">
            Search categories
          </label>
          <input id="cat-q" type="search" className="input" placeholder="Search categories" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </PageHero>
      <section className="container section--tight">
        <div className="chips chips--scroll" role="group" aria-label="Category groups" style={{ marginBottom: 48 }}>
          {[{ key: 'all', label: 'All' }, ...categoryGroups].map((g) => (
            <button key={g.key} type="button" className="chip" aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
              {g.label}
            </button>
          ))}
        </div>
        {shown.length === 0 && (
          <div className="empty">
            <p className="h3">No categories found</p>
            <p>Try another search term or choose a different group.</p>
            <button
              type="button"
              className="btn btn--solid"
              onClick={() => {
                setQ('');
                setGroup('all');
              }}
            >
              Show all categories
            </button>
          </div>
        )}
        {shown.map((g) => (
          <section key={g.key} className="cat-group" aria-labelledby={`cg-${g.key}`}>
            <h2 id={`cg-${g.key}`} className="h3 cat-group__title" data-reveal>
              {g.label}
            </h2>
            <ul className="cat-grid" data-stagger>
              {g.items.map((h) => {
                const img = categoryImage(h, catalog);
                const count = catalog?.collectionByHandle.get(h)?.p.length;
                return (
                  <li key={h}>
                    <Link to={`/collections/${h}`} className="cat-tile">
                      <span className="cat-tile__img">
                        <Img src={img?.src} alt="" sizes="(max-width: 600px) 50vw, 20vw" max={600} />
                      </span>
                      <span className="cat-tile__title">{collectionTitle(h, catalog)}</span>
                      <span className="cat-tile__meta">
                        {count ? `${count} products` : ''} <Icon name="arrow" width={14} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {group === 'all' && !q && others.length > 0 && (
          <section className="cat-group">
            <h2 className="h3 cat-group__title">More collections</h2>
            <div className="chips">
              {others.map((c) => (
                <Link key={c.handle} to={`/collections/${c.handle}`} className="chip">
                  {c.title} <span className="count">{c.p.length}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
