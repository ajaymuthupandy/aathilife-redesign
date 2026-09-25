import 'server-only';
/**
 * Server-side catalogue access.
 *
 * Reads the snapshot of the live Shopify store in /data (refreshed on every
 * Vercel build by scripts/sync-catalog.mjs). Pages are statically generated
 * from it; product pages additionally fetch live price/stock from
 * /api/product in the browser.
 *
 * To connect a different backend (e.g. the Shopify Storefront API), replace
 * the readers in this file — pages only use the exported functions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { categoryGroups, zodiacSigns } from '@/content/taxonomy';
import { localCategoryImage } from '@/lib/assets';
import type { Catalog, CollectionRef, ImageRef, Journal, Policy, ProductDetail, ProductSummary, RawCatalog } from '@/lib/types';
import { collectionTitle, GENERIC_COLLECTIONS, hydrateCatalog } from './shared';

const DATA = path.join(process.cwd(), 'data');
const readJson = <T,>(...p: string[]): T => JSON.parse(fs.readFileSync(path.join(DATA, ...p), 'utf8')) as T;

let catalog: Catalog | null = null;
export function getCatalog(): Catalog {
  return (catalog ??= hydrateCatalog(readJson<RawCatalog>('catalog.json')));
}

/** The catalogue as served to the browser (search, filters, wishlist): collection copy/images stripped. */
export function getClientCatalog(): RawCatalog {
  const raw = readJson<RawCatalog>('catalog.json');
  return { ...raw, collections: raw.collections.map((c) => ({ handle: c.handle, title: c.title, description: '', image: null, updated: '', p: c.p })) };
}

const HANDLE = /^[a-z0-9][a-z0-9-]{0,254}$/i;
export const getProduct = cache((handle: string): ProductDetail | null => {
  if (!HANDLE.test(handle)) return null;
  try {
    return readJson<ProductDetail>('products', `${handle}.json`);
  } catch {
    return null;
  }
});

let journal: Journal | null = null;
export const getJournal = (): Journal => (journal ??= readJson<Journal>('journal.json'));

let policies: Record<string, Policy> | null = null;
export const getPolicies = (): Record<string, Policy> => (policies ??= readJson<Record<string, Policy>>('policies.json'));

/* ---------------- collections ---------------- */

export const titleOf = (handle: string) => collectionTitle(handle, getCatalog());

/** Best available image for a collection: curated local asset → Shopify collection image → first product. */
export function categoryImage(handle: string): ImageRef | null {
  const local = localCategoryImage(handle);
  if (local) return local;
  const cat = getCatalog();
  const c = cat.collectionByHandle.get(handle);
  if (!c) return null;
  if (c.image) return c.image;
  return c.p.map((i) => cat.products[i]).find((p) => p?.image)?.image || null;
}

export const productCount = (handle: string) => (handle === 'all' ? getCatalog().products.length : getCatalog().collectionByHandle.get(handle)?.p.length || 0);

/** Only collections that currently contain products. */
export const hasProducts = (handle: string) => productCount(handle) > 0;

export interface NavCollection extends CollectionRef {
  count: number;
  image: string | null;
}

/** Title, size and thumbnail for every collection referenced by the taxonomy (mega menu, mobile menu). */
export function navCollections(): Record<string, NavCollection> {
  const out: Record<string, NavCollection> = {};
  for (const h of new Set(categoryGroups.flatMap((g) => g.items))) {
    const count = productCount(h);
    if (!count) continue;
    out[h] = { handle: h, title: titleOf(h), count, image: categoryImage(h)?.src || null };
  }
  return out;
}

export const allCategoryHandles = () => [...new Set(categoryGroups.flatMap((g) => g.items))].filter((h) => !zodiacSigns.includes(h));

/* ---------------- product context ---------------- */

export function productContext(handle: string) {
  const cat = getCatalog();
  const summary = cat.byHandle.get(handle) || null;
  if (!summary) return { summary: null, parent: null, related: [] as ProductSummary[], categories: [] as CollectionRef[] };

  // breadcrumb parent: the most specific real collection this product is in
  const parentCol =
    summary.collections
      .filter((h) => !GENERIC_COLLECTIONS.has(h))
      .map((h) => cat.collectionByHandle.get(h)!)
      .sort((a, b) => a.p.length - b.p.length)
      .find((c) => c.p.length >= 3) || null;

  const pool = new Map<string, number>();
  for (const h of summary.collections) {
    if (GENERIC_COLLECTIONS.has(h)) continue;
    const c = cat.collectionByHandle.get(h)!;
    const weight = 1 / Math.log2(c.p.length + 2);
    for (const i of c.p) {
      const p = cat.products[i];
      if (p.handle !== handle && p.available) pool.set(p.handle, (pool.get(p.handle) || 0) + weight);
    }
  }
  const related = [...pool.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([h]) => cat.byHandle.get(h)!);

  const categories = summary.collections.filter((h) => !['all', 'frontpage'].includes(h)).map((h) => ({ handle: h, title: titleOf(h) }));
  return { summary, parent: parentCol ? { handle: parentCol.handle, title: parentCol.title } : null, related, categories };
}
