import { liveProduct } from './_shopify.js';

/** GET /api/product?handle=… — live price & availability for one product. */
export default async function handler(req, res) {
  const { status, body } = await liveProduct(String(req.query.handle || ''));
  res.setHeader('Cache-Control', status === 200 ? 's-maxage=60, stale-while-revalidate=600' : 'no-store');
  res.status(status).json(body);
}
