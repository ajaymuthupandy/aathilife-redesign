import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Catalog, ProductSummary } from '@/lib/types';
import { PRICE_BANDS, refineFacets, SORTS, sortProducts, type SortKey } from '@/lib/catalog';
import { config } from '@/lib/config';
import { plural } from '@/lib/format';
import { useScrollReveal } from '@/animations/hooks';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { ProductCard } from './ProductCard';
import { Icon } from './Icon';

/**
 * Filterable, sortable, paginated product grid. All state lives in the URL
 * (?sort, ?stock, ?price, ?filter, ?page) so results are shareable and survive refresh/back.
 */
export function ProductListing({ catalog, products, current, emptyText }: { catalog: Catalog; products: ProductSummary[]; current: string; emptyText?: string }) {
  const [params, setParams] = useSearchParams();
  const sort = (params.get('sort') as SortKey) || 'featured';
  const stock = params.get('stock') === '1';
  const price = params.get('price') || '';
  const filter = params.get('filter') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const grid = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const shown = useRef(0);

  const facets = useMemo(() => refineFacets(catalog, products, current), [catalog, products, current]);

  const filtered = useMemo(() => {
    let list = products;
    if (filter) list = list.filter((p) => p.collections.includes(filter));
    if (stock) list = list.filter((p) => p.available);
    const band = PRICE_BANDS.find((b) => b.key === price);
    if (band) list = list.filter((p) => p.price >= band.min && p.price <= band.max);
    return sortProducts(list, sort);
  }, [products, filter, stock, price, sort]);

  const visible = filtered.slice(0, page * config.pageSize);
  const more = filtered.length - visible.length;

  const update = (patch: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    if (resetPage) next.delete('page');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // stagger only the newly appended cards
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
  }, [filter, stock, price, sort, current]);
  useScrollReveal(grid, []);

  // infinite loading: auto-load the next page when the sentinel nears the viewport
  useEffect(() => {
    if (!more || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && update({ page: String(page + 1) }, false), { rootMargin: '600px 0px' });
    io.observe(sentinel.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [more, page]);

  const activeCount = [filter, stock, price].filter(Boolean).length;

  return (
    <div className="listing">
      {facets.length > 0 && (
        <div className="chips chips--scroll listing__facets" role="group" aria-label="Refine by category">
          <button type="button" className="chip" aria-pressed={!filter} onClick={() => update({ filter: null })}>
            All
          </button>
          {facets.map((f) => (
            <button key={f.handle} type="button" className="chip" aria-pressed={filter === f.handle} onClick={() => update({ filter: filter === f.handle ? null : f.handle })}>
              {f.title} <span className="count">{f.count}</span>
            </button>
          ))}
        </div>
      )}
      <div className="listing__bar">
        <p className="listing__count" aria-live="polite">
          {plural(filtered.length, 'product')}
        </p>
        <div className="listing__controls">
          <label className="toggle">
            <input type="checkbox" checked={stock} onChange={(e) => update({ stock: e.target.checked ? '1' : null })} />
            <span className="toggle__ui" aria-hidden="true" />
            In stock only
          </label>
          <label className="sr-only" htmlFor="price-band">
            Price
          </label>
          <select id="price-band" className="select select--sm" value={price} onChange={(e) => update({ price: e.target.value || null })}>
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
          <select id="sort-by" className="select select--sm" value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          {activeCount > 0 && (
            <button type="button" className="link" onClick={() => update({ filter: null, stock: null, price: null })}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <p className="h3">Nothing here just yet</p>
          <p>{emptyText || 'No products match these filters. Try removing a filter or browsing all products.'}</p>
          {activeCount > 0 && (
            <button type="button" className="btn btn--solid" onClick={() => update({ filter: null, stock: null, price: null })}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="product-grid" ref={grid}>
          {visible.map((p, i) => (
            <ProductCard key={p.handle} product={p} priority={i < 4} />
          ))}
        </div>
      )}

      {more > 0 && (
        <div className="load-more" ref={sentinel}>
          <p className="small muted">
            Showing {visible.length.toLocaleString('en-IN')} of {filtered.length.toLocaleString('en-IN')}
          </p>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${(visible.length / filtered.length) * 100}%` }} />
          </div>
          <button type="button" className="btn btn--solid" onClick={() => update({ page: String(page + 1) }, false)}>
            Load more <Icon name="plus" width={16} />
          </button>
        </div>
      )}
    </div>
  );
}
