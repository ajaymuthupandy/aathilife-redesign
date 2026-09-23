/**
 * Catalogue data layer.
 *
 * Reads the static snapshot generated from the live Shopify store
 * (public/data, refreshed on every deploy by scripts/sync-catalog.mjs) and
 * enriches product pages with live price/stock via /api/product.
 *
 * To connect a different backend (e.g. the Shopify Storefront API with a
 * token), replace the fetchers in this file — components only use the
 * exported hooks and selectors.
 */
import { useEffect, useState } from 'react';
import type { Article, Catalog, Collection, Policy, ProductDetail, ProductSummary } from './types';

type RawCatalog = Omit<Catalog, 'byHandle' | 'collectionByHandle'>;

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

let catalogPromise: Promise<Catalog> | null = null;
let catalogValue: Catalog | null = null;

export function loadCatalog(): Promise<Catalog> {
  if (!catalogPromise) {
    catalogPromise = json<RawCatalog>('/data/catalog.json').then((raw) => {
      raw.products.forEach((p) => (p.collections = []));
      for (const c of raw.collections) for (const i of c.p) raw.products[i]?.collections.push(c.handle);
      const cat: Catalog = {
        ...raw,
        byHandle: new Map(raw.products.map((p) => [p.handle, p])),
        collectionByHandle: new Map(raw.collections.map((c) => [c.handle, c])),
      };
      catalogValue = cat;
      return cat;
    });
    catalogPromise.catch(() => (catalogPromise = null));
  }
  return catalogPromise;
}

export function useCatalog(): { catalog: Catalog | null; error: Error | null } {
  const [catalog, setCatalog] = useState<Catalog | null>(catalogValue);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    if (catalog) return;
    let alive = true;
    loadCatalog().then((c) => alive && setCatalog(c), (e) => alive && setError(e));
    return () => {
      alive = false;
    };
  }, [catalog]);
  return { catalog, error };
}

/* ---------------- selectors ---------------- */

export const collectionProducts = (cat: Catalog, handle: string): ProductSummary[] => {
  if (handle === 'all') return cat.products;
  const c = cat.collectionByHandle.get(handle);
  return c ? c.p.map((i) => cat.products[i]).filter(Boolean) : [];
};

export const collectionImage = (cat: Catalog, c: Collection) =>
  c.image?.src || (c.p.length ? cat.products[c.p[0]]?.image?.src : undefined);

export type SortKey = 'featured' | 'best' | 'price-asc' | 'price-desc' | 'newest' | 'title' | 'discount';
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'discount', label: 'Biggest savings' },
  { key: 'title', label: 'Alphabetical' },
];

export function sortProducts(list: ProductSummary[], key: SortKey): ProductSummary[] {
  const a = [...list];
  switch (key) {
    case 'price-asc':
      return a.sort((x, y) => x.price - y.price);
    case 'price-desc':
      return a.sort((x, y) => y.price - x.price);
    case 'newest':
      return a.sort((x, y) => y.created.localeCompare(x.created));
    case 'title':
      return a.sort((x, y) => x.title.localeCompare(y.title));
    case 'discount':
      return a.sort((x, y) => saving(y) - saving(x));
    default:
      // in-stock first, keeping the store's merchandised order otherwise
      return a.sort((x, y) => Number(y.available) - Number(x.available));
  }
}
const saving = (p: ProductSummary) => (p.compareAt ? (p.compareAt - p.price) / p.compareAt : 0);

export const PRICE_BANDS = [
  { key: 'u500', label: 'Under ₹500', min: 0, max: 499.99 },
  { key: '500-1000', label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { key: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000.01, max: 2500 },
  { key: '2500-5000', label: '₹2,500 – ₹5,000', min: 2500.01, max: 5000 },
  { key: 'o5000', label: 'Above ₹5,000', min: 5000.01, max: Infinity },
] as const;

/** Most useful sub-collections to refine a list by (excluding the current one & merchandising lists). */
const HIDDEN_FACETS = new Set(['all', 'frontpage', 'featured-products', 'top-moving-products', 'gem-stone-products', 'others-gemstones', 'others', 'men', 'women']);
export function refineFacets(cat: Catalog, list: ProductSummary[], current: string, limit = 14) {
  const counts = new Map<string, number>();
  for (const p of list) for (const h of p.collections) if (h !== current && !HIDDEN_FACETS.has(h)) counts.set(h, (counts.get(h) || 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= 2 && n < list.length)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([handle, count]) => ({ handle, count, title: cat.collectionByHandle.get(handle)?.title || handle }));
}

/* ---------------- search ---------------- */

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, ' ');
const haystacks = new WeakMap<ProductSummary, { title: string; rest: string }>();

export function searchCatalog(cat: Catalog, query: string) {
  const q = norm(query).trim();
  if (!q) return { products: [] as ProductSummary[], collections: [] as Collection[] };
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: [ProductSummary, number][] = [];
  for (const p of cat.products) {
    let h = haystacks.get(p);
    if (!h) {
      const colTitles = p.collections.map((c) => cat.collectionByHandle.get(c)?.title || '').join(' ');
      h = { title: norm(p.title), rest: norm(`${p.type} ${p.tags.join(' ')} ${colTitles} ${p.collections.join(' ')}`) };
      haystacks.set(p, h);
    }
    let score = h.title.includes(q) ? 12 : 0;
    let ok = true;
    for (const t of tokens) {
      const inTitle = h.title.includes(t);
      const inRest = h.rest.includes(t);
      if (!inTitle && !inRest) {
        ok = false;
        break;
      }
      score += inTitle ? 4 : 1;
    }
    if (ok) scored.push([p, score + (p.available ? 1 : 0)]);
  }
  scored.sort((a, b) => b[1] - a[1]);
  const collections = cat.collections
    .filter((c) => c.p.length && tokens.every((t) => norm(`${c.title} ${c.handle}`).includes(t)))
    .sort((a, b) => b.p.length - a.p.length);
  return { products: scored.map(([p]) => p), collections };
}

/* ---------------- product detail ---------------- */

const detailCache = new Map<string, Promise<ProductDetail>>();
export function loadProduct(handle: string) {
  if (!detailCache.has(handle)) {
    const p = json<ProductDetail>(`/data/products/${encodeURIComponent(handle)}.json`);
    p.catch(() => detailCache.delete(handle));
    detailCache.set(handle, p);
  }
  return detailCache.get(handle)!;
}

export interface LiveProduct {
  available: boolean;
  variants: { id: number; available: boolean; price: number; compareAt: number | null }[];
}
/** Live price/stock from the storefront (non-blocking; snapshot data renders first). */
export async function loadLive(handle: string): Promise<LiveProduct | null> {
  try {
    const res = await fetch(`/api/product?handle=${encodeURIComponent(handle)}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/* ---------------- journal & policies ---------------- */

let journalPromise: Promise<{ title: string; blog: string; articles: Article[] }> | null = null;
export const loadJournal = () => (journalPromise ??= json('/data/journal.json'));

let policyPromise: Promise<Record<string, Policy>> | null = null;
export const loadPolicies = () => (policyPromise ??= json('/data/policies.json'));

/** Generic async hook. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data: T | null; error: Error | null; loading: boolean }>({ data: null, error: null, loading: true });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then(
      (data) => alive && setState({ data, error: null, loading: false }),
      (error) => alive && setState({ data: null, error, loading: false }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
