'use client';
import { useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ProductSummary } from '@/lib/types';
import { useCatalog } from '@/lib/catalog/client';
import { applyFilters, collectionProducts, isSortKey, PRICE_BANDS, refineFacets, searchCatalog, SORTS } from '@/lib/catalog/shared';
import { config } from '@/lib/config';
import { number, plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { ProductCard, ProductCardSkeleton, productGridClass } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import { chipClass, ChipCount, EmptyState } from '@/components/ui/primitives';
import { pillSelectClass } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';

export type ListingSource = { kind: 'collection'; handle: string } | { kind: 'search'; query: string };

/**
 * Filterable, sortable, progressively loaded product grid. All state lives in
 * the URL (?sort, ?stock, ?price, ?filter, ?page) so results are shareable and
 * survive refresh/back. The first page is server-rendered; the full catalogue
 * loads in the background to power filters, sorting and "load more".
 */
export function ProductListing({ source, initial, total, emptyText }: { source: ListingSource; initial: ProductSummary[]; total: number; emptyText?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { catalog, error } = useCatalog();
  const grid = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const shown = useRef(initial.length);

  const sortParam = params.get('sort');
  const filters = {
    sort: isSortKey(sortParam) ? sortParam : 'featured',
    stock: params.get('stock') === '1',
    price: params.get('price') || '',
    filter: params.get('filter') || '',
  } as const;
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const current = source.kind === 'collection' ? source.handle : 'search';
  const query = source.kind === 'search' ? source.query : '';

  const all = useMemo(() => {
    if (!catalog) return null;
    return source.kind === 'collection' ? collectionProducts(catalog, source.handle) : searchCatalog(catalog, query).products;
  }, [catalog, source.kind, current, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const facets = useMemo(() => (catalog && all ? refineFacets(catalog, all, current) : []), [catalog, all, current]);
  const filtered = useMemo(() => (all ? applyFilters(all, filters) : null), [all, filters.sort, filters.stock, filters.price, filters.filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = [filters.filter, filters.stock, filters.price].filter(Boolean).length;
  const waiting = !filtered && (activeCount > 0 || filters.sort !== 'featured' || page > 1) && !error;
  const list = filtered || initial;
  const count = filtered ? filtered.length : total;
  const visible = list.slice(0, page * config.pageSize);
  const more = count - visible.length;

  const update = (patch: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (resetPage) next.delete('page');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const clear = () => update({ filter: null, stock: null, price: null });

  // stagger only newly appended cards
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const cards = Array.from(el.children).slice(shown.current);
    if (cards.length && !prefersReducedMotion()) gsap.fromTo(cards, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out', overwrite: true });
    shown.current = visible.length;
  }, [visible.length]);
  // restart the stagger when the filter set changes
  useEffect(() => {
    shown.current = 0;
  }, [filters.filter, filters.stock, filters.price, filters.sort, current]);

  // infinite loading: fetch the next page as the sentinel nears the viewport
  useEffect(() => {
    if (!more || !filtered || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && update({ page: String(page + 1) }, false), { rootMargin: '600px 0px' });
    io.observe(sentinel.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [more, page, !!filtered]);

  return (
    <div>
      {facets.length > 0 && (
        <div className="no-scrollbar bleed mb-6.5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Refine by category">
          <button type="button" className={chipClass()} aria-pressed={!filters.filter} onClick={() => update({ filter: null })}>
            All
          </button>
          {facets.map((f) => (
            <button key={f.handle} type="button" className={chipClass()} aria-pressed={filters.filter === f.handle} onClick={() => update({ filter: filters.filter === f.handle ? null : f.handle })}>
              {f.title} <ChipCount n={f.count} />
            </button>
          ))}
        </div>
      )}

      <div className="mb-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 border-y border-line bg-paper/95 py-4 backdrop-blur-md sm:sticky sm:top-0 sm:z-5">
        <p className="text-sm font-medium text-ink-2" aria-live="polite">
          {plural(count, 'product')}
        </p>
        <div className="flex w-full flex-wrap items-center gap-x-4.5 gap-y-2.5 sm:w-auto">
          <label className="relative inline-flex min-h-10 w-full cursor-pointer items-center gap-2.5 text-sm font-medium sm:w-auto">
            <input type="checkbox" className="peer sr-only" checked={filters.stock} onChange={(e) => update({ stock: e.target.checked ? '1' : null })} />
            <span
              aria-hidden="true"
              className="relative h-5 w-9 rounded-full bg-stone transition-colors duration-300 peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold after:absolute after:top-[3px] after:left-[3px] after:size-3.5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-300 after:ease-silk after:content-[''] peer-checked:after:translate-x-4"
            />
            In stock only
          </label>
          <label className="sr-only" htmlFor="price-band">
            Price
          </label>
          <select id="price-band" className={pillSelectClass('min-w-0 flex-1 sm:flex-none')} value={filters.price} onChange={(e) => update({ price: e.target.value || null })}>
            <option value="">Any price</option>
            {PRICE_BANDS.map((b) => (
              <option key={b.key} value={b.key}>
                {b.label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="sort-by">
            Sort by
          </label>
          <select id="sort-by" className={pillSelectClass('min-w-0 flex-1 sm:flex-none')} value={filters.sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          {activeCount > 0 && (
            <button type="button" className="min-h-10 text-xs font-semibold uppercase tracking-label underline underline-offset-4" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {waiting ? (
        <div className={productGridClass} aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : count === 0 ? (
        <EmptyState title="Nothing here just yet" action={activeCount > 0 ? <Button variant="solid" onClick={clear}>Clear filters</Button> : undefined}>
          {emptyText || 'No products match these filters. Try removing a filter or browsing all products.'}
        </EmptyState>
      ) : (
        <div className={productGridClass} ref={grid}>
          {visible.map((p, i) => (
            <ProductCard key={p.handle} product={p} priority={i < 4} />
          ))}
        </div>
      )}

      {more > 0 && !waiting && (
        <div className="mt-16 flex flex-col items-center gap-4" ref={sentinel}>
          <p className="text-sm text-muted">
            Showing {number(visible.length)} of {number(count)}
          </p>
          <div className="relative h-px w-50 bg-line" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 bg-forest" style={{ width: `${(visible.length / count) * 100}%` }} />
          </div>
          <Button variant="solid" onClick={() => update({ page: String(page + 1) }, false)} disabled={!filtered}>
            {filtered ? (
              <>
                Load more <Icon name="plus" width={16} />
              </>
            ) : (
              'Loading…'
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

/** Server-rendered first page (Suspense fallback and no-JS view). */
export function StaticGrid({ products, className }: { products: ProductSummary[]; className?: string }) {
  return (
    <div className={cn(productGridClass, className)}>
      {products.map((p, i) => (
        <ProductCard key={p.handle} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
