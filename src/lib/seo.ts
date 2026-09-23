import { useEffect } from 'react';
import { config } from './config';
import { clampText } from './format';

export interface SeoInput {
  title: string;
  description?: string;
  /** path on the canonical site, e.g. /products/karungali-mala */
  path: string;
  image?: string | null;
  type?: 'website' | 'product' | 'article';
  jsonLd?: object | object[];
  noindex?: boolean;
}

const SUFFIX = ' | AathiLife';
const DEFAULT_DESC =
  'Shop Karungali malas, Rudraksha, gemstone bracelets and spiritual essentials at AathiLife. Explore sizes, materials and designs for prayer and everyday wear.';

function meta(attr: 'name' | 'property', key: string, content: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) return el?.remove();
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export const absolute = (path: string) => `${config.siteUrl.replace(/\/$/, '')}${path}`;
const absImage = (src?: string | null) => (!src ? undefined : src.startsWith('http') ? src : src.startsWith('//') ? `https:${src}` : `${location.origin}${src}`);

/** Per-route head management (title, description, canonical, Open Graph, JSON-LD). */
export function useSeo(s: SeoInput | null) {
  const key = s ? JSON.stringify(s) : '';
  useEffect(() => {
    if (!s) return;
    const title = s.title.endsWith('AathiLife') ? s.title : `${s.title}${SUFFIX}`;
    const description = clampText(s.description || DEFAULT_DESC, 160);
    document.title = title;
    meta('name', 'description', description);
    meta('name', 'robots', s.noindex ? 'noindex, follow' : undefined);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:type', s.type === 'product' ? 'product' : s.type === 'article' ? 'article' : 'website');
    meta('property', 'og:url', absolute(s.path));
    meta('property', 'og:image', absImage(s.image));
    meta('name', 'twitter:card', 'summary_large_image');
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = absolute(s.path);
    document.getElementById('route-jsonld')?.remove();
    if (s.jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'route-jsonld';
      script.textContent = JSON.stringify(s.jsonLd);
      document.head.appendChild(script);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
});
