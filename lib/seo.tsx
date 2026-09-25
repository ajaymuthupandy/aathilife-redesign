import type { Metadata } from 'next';
import { config } from './config';
import { clampText } from './format';

export const DEFAULT_DESCRIPTION =
  'Shop Karungali malas, Rudraksha, gemstone bracelets and spiritual essentials at AathiLife. Explore sizes, materials and designs for prayer and everyday wear.';
const DEFAULT_IMAGE = '/assets/story/rudraksha-field.webp';

/** Canonical URL on the live domain (keeps search equity on aathilife.com). */
export const absolute = (path: string) => `${config.siteUrl}${path}`;

/**
 * Origin that actually serves this app's local assets (for og:image). The
 * canonical domain may still be the Shopify theme, which has no /assets/*.
 */
const assetOrigin = (
  process.env.PUBLIC_ORIGIN ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : config.siteUrl)
).replace(/\/$/, '');
export const absImage = (src?: string | null) =>
  !src ? `${assetOrigin}${DEFAULT_IMAGE}` : src.startsWith('http') ? src : src.startsWith('//') ? `https:${src}` : `${assetOrigin}${src}`;

export interface SeoInput {
  title: string;
  description?: string;
  /** path on the canonical site, e.g. /products/karungali-mala */
  path: string;
  image?: string | null;
  type?: 'website' | 'article';
  noindex?: boolean;
}

/** Per-route metadata: title, description, canonical, Open Graph, Twitter, robots. */
export function buildMetadata({ title, description, path, image, type = 'website', noindex }: SeoInput): Metadata {
  const full = /AathiLife$/.test(title) ? title : `${title} | AathiLife`;
  const desc = clampText(description || DEFAULT_DESCRIPTION, 160);
  const img = absImage(image);
  return {
    title: { absolute: full },
    description: desc,
    alternates: { canonical: absolute(path) },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: full, description: desc, url: absolute(path), siteName: 'AathiLife', type, images: [{ url: img }], locale: 'en_IN' },
    twitter: { card: 'summary_large_image', title: full, description: desc, images: [img] },
  };
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
});

/** Structured data script (escaped so store copy can never close the tag). */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
