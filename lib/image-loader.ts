'use client';

/**
 * next/image loader (next.config → images.loaderFile).
 *
 * Product photography lives on AathiLife's Shopify CDN, which resizes on the
 * `width` query and negotiates WebP/AVIF itself — no need to re-optimise it on
 * Vercel. Local photos under /assets/<dir>/ have pre-built width buckets in
 * /assets/_w/ (scripts/resize-assets.mjs); the smallest bucket that covers the
 * requested width is served, and the master above the largest bucket.
 */
import { LOCAL_RESIZABLE, LOCAL_WIDTHS } from './local-image';

export default function shopifyLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const base = src.startsWith('//') ? `https:${src}` : src;
  if (base.includes('cdn.shopify.com') || base.includes('/cdn/shop/')) {
    return `${base}${base.includes('?') ? '&' : '?'}width=${width}`;
  }
  const local = LOCAL_RESIZABLE.exec(base);
  const bucket = LOCAL_WIDTHS.find((w) => w >= width);
  if (local && bucket) return `/assets/_w/${local[1]}/${local[2]}-${bucket}.webp`;
  return base;
}
