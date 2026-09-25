import type { MetadataRoute } from 'next';
import { absolute } from '@/lib/seo';
import { getCatalog, getJournal, getPolicies, getProduct } from '@/lib/catalog/server';
import { policyPath } from '@/lib/policies';

const CONTENT = ['/', '/pages/shop-categories', '/pages/about', '/pages/contact', '/pages/support', '/pages/faqs', '/pages/yoga-classes', '/blogs/aathi-journal', '/collections/all'];

const day = (iso?: string) => (iso ? new Date(iso) : undefined);

export default function sitemap(): MetadataRoute.Sitemap {
  const cat = getCatalog();
  const journal = getJournal();
  const policies = getPolicies();
  const entries: MetadataRoute.Sitemap = [
    ...CONTENT.map((p) => ({ url: absolute(p) })),
    ...cat.collections.filter((c) => c.p.length).map((c) => ({ url: absolute(`/collections/${c.handle}`), lastModified: day(c.updated) })),
    ...cat.products.map((p) => ({ url: absolute(`/products/${p.handle}`), lastModified: day(getProduct(p.handle)?.updated || p.created) })),
    ...journal.articles.map((a) => ({ url: absolute(`/blogs/aathi-journal/${a.handle}`), lastModified: day(a.published) })),
    ...Object.keys(policies).map((key) => ({ url: absolute(policyPath(key)) })),
  ];
  const seen = new Set<string>();
  return entries.filter((e) => (seen.has(e.url) ? false : (seen.add(e.url), true)));
}
