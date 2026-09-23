/**
 * Runtime configuration. Only genuinely public values live here (VITE_PUBLIC_*).
 * No secret is required: the catalogue comes from the public storefront and
 * checkout is handed to Shopify's hosted, PCI-compliant checkout.
 */
const env = import.meta.env;

export const config = {
  /** The live Shopify store — cart, checkout, customer accounts and forms post here. */
  storeUrl: (env.VITE_PUBLIC_STORE_URL as string) || 'https://aathilife.com',
  /** Canonical origin for SEO. Keeps search equity on the real domain. */
  siteUrl: (env.VITE_PUBLIC_SITE_URL as string) || 'https://aathilife.com',
  currency: 'INR',
  pageSize: 24,
} as const;
