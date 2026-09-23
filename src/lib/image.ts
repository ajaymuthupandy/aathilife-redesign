/**
 * Responsive image helpers. Shopify CDN images accept a `width` query and
 * negotiate WebP/AVIF automatically; local assets are already WebP.
 */
const WIDTHS = [240, 360, 480, 640, 800, 1000, 1200, 1600];

export const isShopify = (src: string) => src.includes('cdn.shopify.com') || src.includes('/cdn/shop/');

export function sized(src: string, width: number) {
  if (!isShopify(src)) return src;
  const base = src.startsWith('//') ? `https:${src}` : src;
  return `${base}${base.includes('?') ? '&' : '?'}width=${width}`;
}

export function srcSet(src: string, max = 1600) {
  if (!isShopify(src)) return undefined;
  return WIDTHS.filter((w) => w <= max)
    .map((w) => `${sized(src, w)} ${w}w`)
    .join(', ');
}
