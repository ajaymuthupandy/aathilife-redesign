#!/usr/bin/env node
/**
 * SEO prerender — writes dist/<route>/index.html for every product, collection,
 * article and content page with its own <title>, description, canonical,
 * Open Graph, JSON-LD and crawlable fallback content (replaced by the React
 * app on load). Also emits sitemap.xml and robots.txt.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE = (process.env.VITE_PUBLIC_SITE_URL || 'https://aathilife.com').replace(/\/$/, '');
const ORIGIN = process.env.PUBLIC_ORIGIN || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : SITE);
const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
const catalog = JSON.parse(await fs.readFile(path.join(DIST, 'data/catalog.json'), 'utf8'));
const journal = JSON.parse(await fs.readFile(path.join(DIST, 'data/journal.json'), 'utf8'));
const policies = JSON.parse(await fs.readFile(path.join(DIST, 'data/policies.json'), 'utf8'));
const assets = JSON.parse(await fs.readFile('src/data/generated/assets.json', 'utf8'));

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const clamp = (s, n = 160) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);
const abs = (p) => `${SITE}${p}`;
const img = (src) => (!src ? `${ORIGIN}/assets/story/rudraksha-field.webp` : src.startsWith('http') ? src : `${ORIGIN}${src}`);

function page({ route, title, description, image, type = 'website', jsonLd = [], body = '', noindex = false }) {
  const t = /AathiLife$/.test(title) ? title : `${title} | AathiLife`;
  const d = clamp(description || 'Shop Karungali malas, Rudraksha, gemstone bracelets and spiritual essentials at AathiLife.');
  const head = [
    `<title>${esc(t)}</title>`,
    `<meta name="description" content="${esc(d)}" />`,
    `<link rel="canonical" href="${esc(abs(route))}" />`,
    noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    '<meta property="og:site_name" content="AathiLife" />',
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(t)}" />`,
    `<meta property="og:description" content="${esc(d)}" />`,
    `<meta property="og:url" content="${esc(abs(route))}" />`,
    `<meta property="og:image" content="${esc(img(image))}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...[].concat(jsonLd).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  return template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, `<!--seo-->\n    ${head}\n    <!--/seo-->`)
    .replace('<div id="root"></div>', `<div id="root"><div class="seo-fallback">${body}</div></div>`);
}

async function write(route, html) {
  const dir = route === '/' ? DIST : path.join(DIST, route);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html);
}

const crumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
});
const nav = `<nav><a href="/">Home</a> · <a href="/pages/shop-categories">Categories</a> · <a href="/collections/all">Products</a> · <a href="/blogs/aathi-journal">Blogs</a> · <a href="/pages/yoga-classes">Yoga Classes</a> · <a href="/pages/faqs">FAQs</a> · <a href="/pages/about">About</a> · <a href="/pages/support">Support</a> · <a href="/pages/contact">Contact</a></nav>`;
const urls = [];
let count = 0;

// Collections
const byIndex = catalog.products;
const collRoutes = [{ handle: 'all', title: 'All Products', description: 'The complete Aathi Life catalogue — Karungali, Rudraksha, gemstones, silver, Panchaloha, idols, mats and wellness essentials.', p: byIndex.map((_, i) => i), image: null }, ...catalog.collections];
for (const c of collRoutes) {
  if (!c.p.length && c.handle !== 'all') continue;
  const route = `/collections/${c.handle}`;
  const items = c.p.slice(0, 48).map((i) => byIndex[i]);
  const localImg = assets.categories[c.handle]?.src;
  await write(
    route,
    page({
      route,
      title: c.title,
      description: c.description || `Shop ${c.title} at AathiLife — authentic spiritual products delivered after pooja.`,
      image: localImg || c.image?.src,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.title, url: abs(route), mainEntity: { '@type': 'ItemList', numberOfItems: c.p.length, itemListElement: items.slice(0, 24).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/products/${p.handle}`), name: p.title })) } },
        crumbs([['Home', '/'], [c.title, route]]),
      ],
      body: `${nav}<h1>${esc(c.title)}</h1><p>${esc(c.description || '')}</p><ul>${items.map((p) => `<li><a href="/products/${p.handle}">${esc(p.title)}</a> — ₹${p.price}</li>`).join('')}</ul>`,
    }),
  );
  urls.push([route, c.updated]);
  count++;
}

// Products
for (const s of catalog.products) {
  const d = JSON.parse(await fs.readFile(path.join(DIST, 'data/products', `${s.handle}.json`), 'utf8'));
  const route = `/products/${d.handle}`;
  const desc = plain(d.body);
  await write(
    route,
    page({
      route,
      title: d.title,
      description: desc || `${d.title} from AathiLife — authentic spiritual products delivered after pooja.`,
      image: d.images[0]?.src,
      type: 'product',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: d.title,
          description: desc.slice(0, 5000),
          image: d.images.slice(0, 6).map((i) => i.src),
          sku: d.variants[0].sku || String(d.variants[0].id),
          brand: { '@type': 'Brand', name: 'AathiLife' },
          url: abs(route),
          offers: d.variants.map((v) => ({
            '@type': 'Offer',
            sku: v.sku || String(v.id),
            price: v.price.toFixed(2),
            priceCurrency: 'INR',
            availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: abs(`${route}?variant=${v.id}`),
          })),
        },
        crumbs([['Home', '/'], ['Products', '/collections/all'], [d.title, route]]),
      ],
      body: `${nav}<h1>${esc(d.title)}</h1><p>₹${s.price}${s.compareAt ? ` (regular ₹${s.compareAt})` : ''} — ${s.available ? 'In stock' : 'Sold out'}</p>${d.images[0] ? `<img src="${esc(d.images[0].src)}&width=600" alt="${esc(d.title)}" width="600" />`.replace('&width', '?width') : ''}${d.body}`,
    }),
  );
  urls.push([route, d.updated]);
  count++;
}

// Journal
await write(
  '/blogs/aathi-journal',
  page({
    route: '/blogs/aathi-journal',
    title: 'Aathi Journal — Spiritual guides and product education',
    description: 'Spiritual guides and product education from Aathi Life.',
    image: assets.blog[journal.articles[0]?.handle]?.src,
    body: `${nav}<h1>Aathi Journal</h1><ul>${journal.articles.map((a) => `<li><a href="/blogs/aathi-journal/${a.handle}">${esc(a.title)}</a></li>`).join('')}</ul>`,
  }),
);
urls.push(['/blogs/aathi-journal']);
for (const a of journal.articles) {
  const route = `/blogs/aathi-journal/${a.handle}`;
  await write(
    route,
    page({
      route,
      title: a.title,
      description: a.summary,
      image: assets.blog[a.handle]?.src || a.image,
      type: 'article',
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title, datePublished: a.published, author: { '@type': 'Organization', name: a.author }, image: a.image || undefined, mainEntityOfPage: abs(route) },
        crumbs([['Home', '/'], ['Blogs', '/blogs/aathi-journal'], [a.title, route]]),
      ],
      body: `${nav}<h1>${esc(a.title)}</h1>${a.content}`,
    }),
  );
  urls.push([route, a.published]);
  count++;
}

// Content pages
const pages = [
  ['/', 'Karungali Malas, Rudraksha & Spiritual Products | AathiLife', 'Shop Karungali malas, Rudraksha, gemstone bracelets and spiritual essentials at AathiLife. Explore sizes, materials and designs for prayer and everyday wear.'],
  ['/pages/about', 'About AathiLife — Gokul Ram, Aathiyoga & the Aathi way of living', 'AathiLife is a spiritual wellness brand founded by Gokul Ram, founder of Aathilife and Aathiyoga, with more than 25 years of experience in yoga, spirituality, and mindful living.'],
  ['/pages/contact', 'Contact AathiLife', 'Product guidance, order support, delivery questions, returns and gifting help. Call, email or WhatsApp +91 88703 01518.'],
  ['/pages/support', 'Support — orders, delivery, returns & product guidance', 'Phone support 9 AM–6 PM, WhatsApp all day, email support@aathilife.com.'],
  ['/pages/faqs', 'Frequently Asked Questions', 'Product guidance, traditional practices, delivery and order support.'],
  ['/pages/yoga-classes', 'Yoga Classes — Aathiyoga with Gokul Ram', 'Online Hatha and Ashtanga Vinyasa yoga classes — asanas, pranayama, kriya, meditation and therapy.'],
  ['/pages/shop-categories', 'Shop Categories', 'Browse authentic spiritual products by sacred material, purpose, tradition, and everyday use.'],
];
for (const [route, title, description] of pages) {
  await write(route, page({ route, title, description, body: `${nav}<h1>${esc(title.replace(/ \| AathiLife$/, ''))}</h1><p>${esc(description)}</p>` }));
  urls.push([route]);
}
for (const [key, pol] of Object.entries(policies)) {
  const route = key.startsWith('page:') ? `/pages/${key.slice(5)}` : `/policies/${key}`;
  await write(route, page({ route, title: pol.title, description: plain(pol.body), body: `${nav}<h1>${esc(pol.title)}</h1>${pol.body}` }));
  urls.push([route]);
}
// Private / utility routes: prerender with noindex so direct loads still get correct meta
for (const [route, title] of [['/cart', 'Your cart'], ['/checkout', 'Checkout'], ['/account', 'Your account'], ['/account/login', 'Sign in'], ['/account/register', 'Create your account'], ['/account/orders', 'Orders & tracking'], ['/account/profile', 'Profile'], ['/account/addresses', 'Addresses'], ['/wishlist', 'Wishlist'], ['/search', 'Search']]) {
  await write(route, page({ route, title, description: 'AathiLife — authentic spiritual products delivered after pooja.', noindex: true, body: nav }));
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map(([u, lm]) => `  <url><loc>${esc(abs(u))}</loc>${lm ? `<lastmod>${new Date(lm).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
  .join('\n')}\n</urlset>\n`;
await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemap);
await fs.writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /search\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`✓ prerendered ${count + pages.length + Object.keys(policies).length + 11} routes · sitemap ${urls.length} URLs · canonical ${SITE} · assets ${ORIGIN}`);
