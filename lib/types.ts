/** Typed domain model. Shapes mirror data/*.json produced by scripts/sync-catalog.mjs. */

export interface ImageRef {
  src: string;
  w: number;
  h: number;
  alt?: string;
}

/** Selling price with the optional "was" price shown struck through. */
export interface Price {
  price: number;
  compareAt: number | null;
}

/** Lightweight product used by grids, search, rails and the wishlist. */
export interface ProductSummary extends Price {
  id: number;
  handle: string;
  title: string;
  maxPrice: number;
  available: boolean;
  image: ImageRef | null;
  image2: ImageRef | null;
  type: string;
  vendor: string;
  tags: string[];
  /** number of variants */
  variants: number;
  /** first variant id (one-tap add to cart when variants === 1) */
  vid: number;
  created: string;
  cod: boolean;
  /** collection handles this product belongs to (derived on load) */
  collections: string[];
}

export interface ProductVariant extends Price {
  id: number;
  title: string;
  options: string[];
  sku: string | null;
  available: boolean;
  grams: number;
  image: string | null;
}

export interface ProductOption {
  name: string;
  values: string[];
}

/** Full product (product detail page). */
export interface ProductDetail {
  id: number;
  handle: string;
  title: string;
  /** sanitised store HTML */
  body: string;
  vendor: string;
  type: string;
  tags: string[];
  created: string;
  updated: string;
  options: ProductOption[];
  variants: ProductVariant[];
  images: ImageRef[];
  cod: boolean;
}

/** Live price/stock from the storefront (merged over the build snapshot). */
export interface LiveProduct {
  handle: string;
  available: boolean;
  variants: (Price & { id: number; available: boolean })[];
}

export interface Collection {
  handle: string;
  title: string;
  description: string;
  image: ImageRef | null;
  updated: string;
  /** product indices into Catalog.products, in the store's merchandised order */
  p: number[];
}

/** Minimal collection link used in navigation, facets and breadcrumbs. */
export interface CollectionRef {
  handle: string;
  title: string;
  count?: number;
}

export interface Catalog {
  generatedAt: string;
  source: string;
  products: ProductSummary[];
  collections: Collection[];
  byHandle: Map<string, ProductSummary>;
  collectionByHandle: Map<string, Collection>;
}

/** Catalogue shape as stored on disk / served to the browser. */
export type RawCatalog = Pick<Catalog, 'generatedAt' | 'source'> & {
  products: Omit<ProductSummary, 'collections'>[];
  collections: Collection[];
};

/** Aathi Journal article. */
export interface Article {
  handle: string;
  blog: string;
  title: string;
  published: string;
  author: string;
  summary: string;
  image: string | null;
  tags: string[];
  /** sanitised store HTML */
  content: string;
  readMinutes: number;
}

export interface Journal {
  blog: string;
  title: string;
  articles: Article[];
}

export interface Policy {
  title: string;
  body: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

/** A category group (mega menu / category directory). */
export interface CategoryGroup {
  key: string;
  label: string;
  /** collection handles, in display order */
  items: string[];
}

export interface Crumb {
  label: string;
  href?: string;
}

/** A cart line (one variant). */
export interface CartLine extends Price {
  variantId: number;
  handle: string;
  title: string;
  variantTitle: string | null;
  image: string | null;
  quantity: number;
  cod: boolean;
}
