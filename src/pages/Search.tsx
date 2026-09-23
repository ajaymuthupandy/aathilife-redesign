import { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchCatalog, useCatalog } from '@/lib/catalog';
import { collectionTitle } from '@/lib/assets';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero, Loading } from '@/components/ui';
import { ProductListing } from '@/components/ProductListing';
import { Icon } from '@/components/Icon';
import { POPULAR_SEARCHES } from '@/components/SearchOverlay';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [draft, setDraft] = useState(q);
  const { catalog } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setDraft(q), [q]);
  const res = useMemo(() => (catalog && q ? searchCatalog(catalog, q) : null), [catalog, q]);
  useReveals(ref, [q]);
  useSeo({ title: q ? `Search: ${q}` : 'Search', description: 'Search the complete AathiLife catalogue.', path: '/search', noindex: true });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(draft.trim() ? { q: draft.trim() } : {});
  };

  return (
    <div ref={ref}>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Search' }]} eyebrow="Search" title={q ? <>Results for “{q}”</> : 'Search the catalogue'}>
        <form className="search-page__form" role="search" onSubmit={submit}>
          <label htmlFor="search-page-input" className="sr-only">
            Search products
          </label>
          <input id="search-page-input" className="input" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Karungali, Rudraksha, Spatika, zodiac…" enterKeyHint="search" />
          <button type="submit" className="btn btn--solid">
            <Icon name="search" width={16} /> Search
          </button>
        </form>
      </PageHero>
      <section className="container section--tight">
        {!catalog ? (
          <Loading />
        ) : !q ? (
          <div className="empty">
            <p className="eyebrow">Popular searches</p>
            <div className="chips" style={{ justifyContent: 'center' }}>
              {POPULAR_SEARCHES.map((s) => (
                <Link key={s} className="chip" to={`/search?q=${encodeURIComponent(s)}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <>
            {res && res.collections.length > 0 && (
              <div className="search-page__cols">
                <p className="eyebrow eyebrow--line">Matching categories</p>
                <div className="chips">
                  {res.collections.slice(0, 12).map((c) => (
                    <Link key={c.handle} className="chip" to={`/collections/${c.handle}`}>
                      {collectionTitle(c.handle, catalog)} <span className="count">{c.p.length}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <ProductListing
              key={q}
              catalog={catalog}
              products={res?.products || []}
              current="search"
              emptyText={`No products match “${q}”. Try a material such as Karungali, Rudraksha or Spatika, or WhatsApp us — we will help you find it.`}
            />
          </>
        )}
      </section>
    </div>
  );
}
