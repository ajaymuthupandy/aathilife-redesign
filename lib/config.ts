/**
 * Runtime configuration. Only genuinely public values live here (NEXT_PUBLIC_*).
 * No secret is required: the catalogue comes from the public storefront and
 * checkout is handed to Shopify's hosted, PCI-compliant checkout.
 */
export const config = {
  /** The live Shopify store — cart, checkout, customer accounts and forms post here. */
  storeUrl: (process.env.NEXT_PUBLIC_STORE_URL || 'https://aathilife.com').replace(/\/$/, ''),
  /** Canonical origin for SEO. Keeps search equity on the real domain. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://aathilife.com').replace(/\/$/, ''),
  currency: 'INR',
  pageSize: 24,
} as const;
