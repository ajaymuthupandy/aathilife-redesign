/** Typed domain model. Shapes mirror public/data/*.json produced by scripts/sync-catalog.mjs. */

export interface ImageRef {
  src: string;
  w: number;
  h: number;
  alt?: string;
}

/** Lightweight product used by grids, search and rails. */
export interface ProductSummary {
  id: number;
  handle: string;
  title: string;
  price: number;
  maxPrice: number;
  compareAt: number | null;
  available: boolean;
  image: ImageRef | null;
  image2: ImageRef | null;
  type: string;
  vendor: string;
  tags: string[];
  /** number of variants */
  variants: number;
  /** first variant id (for one-tap add to cart when variants === 1) */
  vid: number;
  created: string;
  cod: boolean;
  /** collection handles this product belongs to (derived on load) */
  collections: string[];
}

export interface Variant {
  id: number;
  title: string;
  options: string[];
  sku: string | null;
  price: number;
  compareAt: number | null;
  available: boolean;
  grams: number;
  image: string | null;
}

export interface ProductDetail {
  id: number;
  handle: string;
  title: string;
  body: string;
  vendor: string;
  type: string;
  tags: string[];
  created: string;
  updated: string;
  options: { name: string; values: string[] }[];
  variants: Variant[];
  images: ImageRef[];
  cod: boolean;
}

export interface Collection {
  handle: string;
  title: string;
  description: string;
  image: ImageRef | null;
  updated: string;
  /** product indices, in the store's merchandised order */
  p: number[];
}

export interface Catalog {
  generatedAt: string;
  source: string;
  products: ProductSummary[];
  collections: Collection[];
  byHandle: Map<string, ProductSummary>;
  collectionByHandle: Map<string, Collection>;
}

export interface Article {
  handle: string;
  blog: string;
  title: string;
  published: string;
  author: string;
  summary: string;
  image: string | null;
  tags: string[];
  content: string;
  readMinutes: number;
}

export interface Policy {
  title: string;
  body: string;
}

export interface NavItem {
  label: string;
  to: string;
  external?: boolean;
  children?: NavItem[];
}

export interface CategoryGroup {
  key: string;
  label: string;
  /** collection handles, in display order */
  items: string[];
}

export interface CartLine {
  variantId: number;
  handle: string;
  title: string;
  variantTitle: string | null;
  price: number;
  compareAt: number | null;
  image: string | null;
  quantity: number;
  cod: boolean;
}
