import manifest from '@/data/assets.json';
import type { ImageRef } from './types';

/** Original AathiLife imagery stored locally by scripts/sync-assets.mjs (optimised WebP / PNG). */
interface AssetManifest {
  logo: ImageRef;
  categories: Record<string, ImageRef>;
  zodiac: Record<string, ImageRef>;
  blog: Record<string, ImageRef>;
  story: Record<string, ImageRef>;
  editorial: Record<'founder' | 'yoga' | 'wellness', ImageRef>;
  banners: (ImageRef & { name: string; alt: string })[];
  testimonials: ImageRef[];
}

export const assets = manifest as unknown as AssetManifest;

/** Curated local image for a collection handle (category or zodiac artwork), if one exists. */
export const localCategoryImage = (handle: string): ImageRef | null => assets.categories[handle] || assets.zodiac[handle] || null;
