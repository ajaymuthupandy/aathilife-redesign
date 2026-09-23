/**
 * Server-side access to the public AathiLife Shopify storefront.
 * Shopify's storefront JSON endpoints do not send CORS headers, so the browser
 * cannot call them directly; this module runs on Vercel (and in Vite dev).
 */
export const STORE = process.env.SHOPIFY_STORE_URL || 'https://aathilife.com';

export async function liveProduct(handle) {
  if (!/^[a-z0-9][a-z0-9-]{0,254}$/i.test(handle || '')) return { status: 400, body: { error: 'invalid handle' } };
  try {
    const res = await fetch(`${STORE}/products/${encodeURIComponent(handle)}.js`, {
      headers: { Accept: 'application/json', 'User-Agent': 'AathiLifeRedesign/1.0' },
    });
    if (res.status === 404) return { status: 404, body: { error: 'not found' } };
    if (!res.ok) return { status: 502, body: { error: `upstream ${res.status}` } };
    const p = await res.json();
    return {
      status: 200,
      body: {
        handle: p.handle,
        available: p.available,
        variants: p.variants.map((v) => ({
          id: v.id,
          available: v.available,
          price: v.price / 100,
          compareAt: v.compare_at_price ? v.compare_at_price / 100 : null,
        })),
      },
    };
  } catch (e) {
    return { status: 502, body: { error: 'upstream unavailable' } };
  }
}
