import type { NextConfig } from 'next';

/**
 * Preview deployments must never compete with the live store in search.
 * Set ALLOW_INDEXING=true once aathilife.com points at this deployment.
 */
const allowIndexing = process.env.ALLOW_INDEXING === 'true';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  trailingSlash: false,
  typedRoutes: false,
  images: {
    // Shopify's CDN resizes and negotiates WebP/AVIF itself, so product
    // photography bypasses the Vercel optimiser (see lib/image-loader.ts).
    deviceSizes: [390, 640, 828, 1080, 1440, 1920],
    imageSizes: [96, 160, 256, 384],
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.shopify.com' },
      { protocol: 'https', hostname: 'aathilife.com', pathname: '/cdn/shop/**' },
    ],
  },
  // product & collection pages render on demand and read data/ via fs at runtime
  outputFileTracingIncludes: {
    '/products/[handle]': ['./data/*.json', './data/products/**'],
    '/collections/[handle]': ['./data/*.json'],
  },
  experimental: {
    optimizePackageImports: ['gsap'],
  },
  async redirects() {
    return [
      { source: '/about', destination: '/pages/about', permanent: true },
      { source: '/contact', destination: '/pages/contact', permanent: true },
      { source: '/support', destination: '/pages/support', permanent: true },
      { source: '/faqs', destination: '/pages/faqs', permanent: true },
      { source: '/faq', destination: '/pages/faqs', permanent: true },
      { source: '/yoga', destination: '/pages/yoga-classes', permanent: true },
      { source: '/yoga-classes', destination: '/pages/yoga-classes', permanent: true },
      { source: '/categories', destination: '/pages/shop-categories', permanent: true },
      { source: '/collections', destination: '/pages/shop-categories', permanent: false },
      { source: '/products', destination: '/collections/all', permanent: true },
      { source: '/shop', destination: '/collections/all', permanent: true },
      { source: '/blogs', destination: '/blogs/aathi-journal', permanent: true },
      { source: '/blog', destination: '/blogs/aathi-journal', permanent: true },
      { source: '/blogs/news/:slug', destination: '/blogs/aathi-journal/:slug', permanent: true },
      // any other blog handle → the Aathi Journal article of the same handle
      { source: '/blogs/:slug((?!aathi-journal$)[^/]+)', destination: '/blogs/aathi-journal/:slug', permanent: true },
      // Shopify-style nested product URLs resolve to the canonical product page
      { source: '/collections/:collection/products/:handle', destination: '/products/:handle', permanent: true },
      { source: '/login', destination: '/account/login', permanent: true },
      { source: '/register', destination: '/account/register', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(allowIndexing ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, follow' }]),
        ],
      },
    ];
  },
};

export default nextConfig;
