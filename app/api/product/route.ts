import type { LiveProduct } from '@/lib/types';

/**
 * GET /api/product?handle=… — live price & availability for one product.
 *
 * Shopify's storefront JSON endpoints send no CORS headers, so the browser
 * cannot call them directly; this proxies the public `/products/{handle}.js`.
 */
const STORE = (process.env.SHOPIFY_STORE_URL || 'https://aathilife.com').replace(/\/$/, '');
const HANDLE = /^[a-z0-9][a-z0-9-]{0,254}$/i;

interface ShopifyProductJs {
  handle: string;
  available: boolean;
  variants: { id: number; available: boolean; price: number; compare_at_price: number | null }[];
}

const json = (status: number, body: unknown, cache = 'no-store') => Response.json(body, { status, headers: { 'Cache-Control': cache } });

export async function GET(request: Request) {
  const handle = new URL(request.url).searchParams.get('handle') || '';
  if (!HANDLE.test(handle)) return json(400, { error: 'invalid handle' });
  try {
    const res = await fetch(`${STORE}/products/${encodeURIComponent(handle)}.js`, {
      headers: { Accept: 'application/json', 'User-Agent': 'AathiLifeRedesign/2.0' },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return json(404, { error: 'not found' });
    if (!res.ok) return json(502, { error: `upstream ${res.status}` });
    const p = (await res.json()) as ShopifyProductJs;
    const body: LiveProduct = {
      handle: p.handle,
      available: p.available,
      variants: p.variants.map((v) => ({ id: v.id, available: v.available, price: v.price / 100, compareAt: v.compare_at_price ? v.compare_at_price / 100 : null })),
    };
    return json(200, body, 's-maxage=60, stale-while-revalidate=600');
  } catch {
    return json(502, { error: 'upstream unavailable' });
  }
}
