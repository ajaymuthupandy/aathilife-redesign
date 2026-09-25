import type { ProductSummary } from './types';

/** The few fields the client island needs (keeps the serialized payload per card small). */
export type CardProduct = Pick<ProductSummary, 'handle' | 'title' | 'price' | 'compareAt' | 'vid' | 'variants' | 'cod'> & { image: string | null };
export const toCardProduct = (p: ProductSummary): CardProduct => ({
  handle: p.handle,
  title: p.title,
  price: p.price,
  compareAt: p.compareAt,
  vid: p.vid,
  variants: p.variants,
  cod: p.cod,
  image: p.image?.src || null,
});
