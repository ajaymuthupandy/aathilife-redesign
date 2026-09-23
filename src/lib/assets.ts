import manifest from '@/data/generated/assets.json';
import type { Catalog, ImageRef } from './types';
import { titleOverrides } from '@/data/taxonomy';

type Asset = { src: string; w: number; h: number };
const m = manifest as unknown as {
  logo: Asset;
  categories: Record<string, Asset>;
  zodiac: Record<string, Asset>;
  blog: Record<string, Asset>;
  story: Record<string, Asset>;
  editorial: Record<'founder' | 'yoga' | 'wellness', Asset>;
  banners: (Asset & { name: string; alt: string })[];
  testimonials: Asset[];
};

export const assets = m;

/** Best available image for a collection: curated local asset → Shopify collection image → first product. */
export function categoryImage(handle: string, cat?: Catalog | null): ImageRef | null {
  const local = m.categories[handle] || m.zodiac[handle];
  if (local) return local;
  const c = cat?.collectionByHandle.get(handle);
  if (!c || !cat) return null;
  if (c.image) return c.image;
  const first = c.p.map((i) => cat.products[i]).find((p) => p?.image);
  return first?.image || null;
}

export function collectionTitle(handle: string, cat?: Catalog | null) {
  return titleOverrides[handle] || cat?.collectionByHandle.get(handle)?.title || handle.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
