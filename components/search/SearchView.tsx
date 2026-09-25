'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { POPULAR_SEARCHES } from '@/content/navigation';
import { useCatalog } from '@/lib/catalog/client';
import { collectionTitle, searchCatalog } from '@/lib/catalog/shared';
import { Reveal } from '@/components/animations/Reveal';
import { ProductListing } from '@/components/filters/ProductListing';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { controlClass } from '@/components/ui/Field';
import { chipClass, ChipCount, Eyebrow, PageHero, Spinner } from '@/components/ui/primitives';

/** /search?q= — full results across the complete catalogue, with the same filters as collections. */
export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = params.get('q') || '';
  const [draft, setDraft] = useState(q);
  const { catalog, error } = useCatalog();
  const res = useMemo(() => (catalog && q ? searchCatalog(catalog, q) : null), [catalog, q]);

  // keep the field in sync with back/forward navigation
  useEffect(() => setDraft(q), [q]); // eslint-disable-line react-hooks/set-state-in-effect

  useEffect(() => {
    document.title = q ? `Search: ${q} | AathiLife` : 'Search | AathiLife';
  }, [q]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    router.push(t ? `${pathname}?q=${encodeURIComponent(t)}` : pathname);
  };

  return (
    <Reveal deps={[q]}>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Search' }]} eyebrow="Search" title={q ? <>Results for “{q}”</> : 'Search the catalogue'}>
        <form role="search" onSubmit={submit} className="flex max-w-[640px] flex-wrap gap-2.5">
          <label htmlFor="search-page-input" className="sr-only">
            Search products
          </label>
          <input
            id="search-page-input"
            type="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Karungali, Rudraksha, Spatika, zodiac…"
            enterKeyHint="search"
            className={controlClass('min-w-[200px] flex-1 rounded-full px-5.5')}
          />
          <Button type="submit" variant="solid">
            <Icon name="search" width={16} /> Search
          </Button>
        </form>
      </PageHero>
      <section className="wrap py-section-tight">
        {error ? (
          <p className="text-muted">Search is unavailable right now — please refresh the page.</p>
        ) : !q ? (
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <Eyebrow>Popular searches</Eyebrow>
            <div className="flex flex-wrap justify-center gap-2">
              {POPULAR_SEARCHES.map((s) => (
                <Link key={s} className={chipClass()} href={`/search?q=${encodeURIComponent(s)}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>
        ) : !catalog ? (
          <Spinner label="Searching" />
        ) : (
          <>
            {res && res.collections.length > 0 && (
              <div className="mb-9 flex flex-col gap-3.5">
                <Eyebrow>Matching categories</Eyebrow>
                <div className="flex flex-wrap gap-2">
                  {res.collections.slice(0, 12).map((c) => (
                    <Link key={c.handle} className={chipClass()} href={`/collections/${c.handle}`}>
                      {collectionTitle(c.handle, catalog)} <ChipCount n={c.p.length} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <ProductListing
              key={q}
              source={{ kind: 'search', query: q }}
              initial={res?.products.slice(0, 24) || []}
              total={res?.products.length || 0}
              emptyText={`No products match “${q}”. Try a material such as Karungali, Rudraksha or Spatika, or WhatsApp us — we will help you find it.`}
            />
          </>
        )}
      </section>
    </Reveal>
  );
}
