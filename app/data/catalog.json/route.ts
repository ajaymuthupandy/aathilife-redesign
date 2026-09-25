import { getClientCatalog } from '@/lib/catalog/server';

/**
 * The browser catalogue (search, filters, wishlist), emitted as a static file
 * at build time from the same snapshot the pages are rendered from.
 */
export const dynamic = 'force-static';

export function GET() {
  return Response.json(getClientCatalog(), {
    headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400' },
  });
}
