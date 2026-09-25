'use client';

/**
 * next/image loader (next.config → images.loaderFile).
 *
 * Product photography lives on AathiLife's Shopify CDN, which resizes on the
 * `width` query and negotiates WebP/AVIF itself — no need to re-optimise it on
 * Vercel. Local brand assets are pre-optimised WebP and are rendered with
 * `unoptimized` (see components/ui/Img.tsx), so they never reach this loader.
 */
export default function shopifyLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const base = src.startsWith('//') ? `https:${src}` : src;
  if (base.includes('cdn.shopify.com') || base.includes('/cdn/shop/')) {
    return `${base}${base.includes('?') ? '&' : '?'}width=${width}`;
  }
  return base;
}
