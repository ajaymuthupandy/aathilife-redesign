/**
 * Pure catalogue logic shared by Server Components (build-time rendering) and
 * the browser (search, filtering, wishlist). No I/O here.
 */
import { titleOverrides } from '@/content/taxonomy';
import { titleCase } from '@/lib/format';
import type { Catalog, Collection, ProductSummary, RawCatalog } from '@/lib/types';

/** Build lookup maps and derive each product's collection membership. */
export function hydrateCatalog(raw: RawCatalog): Catalog {
  const products: ProductSummary[] = raw.products.map((p) => ({ ...p, collections: [] }));
  for (const c of raw.collections) for (const i of c.p) products[i]?.collections.push(c.handle);
  return {
    generatedAt: raw.generatedAt,
    source: raw.source,
    products,
    collections: raw.collections,
    byHandle: new Map(products.map((p) => [p.handle, p])),
    collectionByHandle: new Map(raw.collections.map((c) => [c.handle, c])),
  };
}

/** Merchandising lists that make poor breadcrumb parents, related-product pools or facets. */
export const GENERIC_COLLECTIONS = new Set([
  'all', 'frontpage', 'featured-products', 'top-moving-products', 'gem-stone-products', 'others-gemstones', 'others',
  'men', 'women', 'children', 'precious-stones', 'exotic-collection', 'dhristi',
]);

export function collectionTitle(handle: string, cat?: Catalog | null) {
  return titleOverrides[handle] || cat?.collectionByHandle.get(handle)?.title || titleCase(handle);
}

export const collectionProducts = (cat: Catalog, handle: string): ProductSummary[] => {
  if (handle === 'all') return cat.products;
  const c = cat.collectionByHandle.get(handle);
  return c ? c.p.map((i) => cat.products[i]).filter(Boolean) : [];
};

/* ---------------- sorting & filtering ---------------- */

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'title' | 'discount';
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'discount', label: 'Biggest savings' },
  { key: 'title', label: 'Alphabetical' },
];
export const isSortKey = (v: string | null): v is SortKey => !!v && SORTS.some((s) => s.key === v);

const saving = (p: ProductSummary) => (p.compareAt ? (p.compareAt - p.price) / p.compareAt : 0);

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

export const PRICE_BANDS = [
  { key: 'u500', label: 'Under ₹500', min: 0, max: 499.99 },
  { key: '500-1000', label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { key: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000.01, max: 2500 },
  { key: '2500-5000', label: '₹2,500 – ₹5,000', min: 2500.01, max: 5000 },
  { key: 'o5000', label: 'Above ₹5,000', min: 5000.01, max: Infinity },
] as const;

export interface ListingFilters {
  sort: SortKey;
  stock: boolean;
  price: string;
  filter: string;
}

export function applyFilters(products: ProductSummary[], f: ListingFilters) {
  let list = products;
  if (f.filter) list = list.filter((p) => p.collections.includes(f.filter));
  if (f.stock) list = list.filter((p) => p.available);
  const band = PRICE_BANDS.find((b) => b.key === f.price);
  if (band) list = list.filter((p) => p.price >= band.min && p.price <= band.max);
  return sortProducts(list, f.sort);
}

const HIDDEN_FACETS = new Set(['all', 'frontpage', 'featured-products', 'top-moving-products', 'gem-stone-products', 'others-gemstones', 'others', 'men', 'women']);

/** Most useful sub-collections to refine a list by (excluding the current one & merchandising lists). */
export function refineFacets(cat: Catalog, list: ProductSummary[], current: string, limit = 14) {
  const counts = new Map<string, number>();
  for (const p of list) for (const h of p.collections) if (h !== current && !HIDDEN_FACETS.has(h)) counts.set(h, (counts.get(h) || 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= 2 && n < list.length)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([handle, count]) => ({ handle, count, title: collectionTitle(handle, cat) }));
}

/* ---------------- search ---------------- */

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, ' ');
const haystacks = new WeakMap<ProductSummary, { title: string; rest: string }>();

/** Ranked search across titles, product types, tags and collection names. */
export function searchCatalog(cat: Catalog, query: string): { products: ProductSummary[]; collections: Collection[] } {
  const q = norm(query).trim();
  if (!q) return { products: [], collections: [] };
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
      if (!inTitle && !h.rest.includes(t)) {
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
