#!/usr/bin/env node
/**
 * Catalogue sync — pulls the live AathiLife Shopify storefront into static JSON.
 *
 * Source of truth: https://aathilife.com (Shopify). Uses only the public,
 * unauthenticated storefront endpoints (products.json, collections.json,
 * collection product lists, the journal Atom feed and policy pages).
 *
 * Output (data/ — read at build time by lib/catalog/server.ts):
 *   catalog.json            product summaries + collections (with ordered membership)
 *   products/<handle>.json  full product detail (description, variants, gallery)
 *   journal.json            Aathi Journal articles
 *   policies.json           store policies (sanitised HTML)
 *
 * Flags:
 *   --soft   keep the committed snapshot if the network is unavailable (used on Vercel)
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const STORE = process.env.SHOPIFY_STORE_URL || 'https://aathilife.com';
const OUT = path.resolve('data');
const SOFT = process.argv.includes('--soft');
const UA = 'Mozilla/5.0 (compatible; AathiLifeRedesignSync/1.0)';

async function get(url, type = 'json', tries = 9) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: type === 'json' ? 'application/json' : '*/*' } });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status} ${url}`), { fatal: true });
      return type === 'json' ? await res.json() : await res.text();
    } catch (err) {
      if (err.fatal || i === tries - 1) throw err;
      // Shopify storefront rate-limits bursts (429) — back off progressively
      await new Promise((r) => setTimeout(r, (String(err.message).includes('429') ? 4000 : 800) * (i + 1)));
    }
  }
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

async function paged(base, key) {
  const all = [];
  for (let page = 1; page < 40; page++) {
    const data = await get(`${base}${base.includes('?') ? '&' : '?'}limit=250&page=${page}`);
    const rows = data[key] || [];
    all.push(...rows);
    if (rows.length < 250) break;
  }
  return all;
}

/* ---------- HTML hygiene ---------- */
const STORE_HOST = /https?:\/\/(www\.)?aathilife\.com/gi;
export function sanitize(html = '') {
  return html
    .replace(/<(script|style|iframe|object|embed|form|noscript)[\s\S]*?<\/\1>/gi, '')
    .replace(/<meta[^>]*>/gi, '')
    .replace(/\s(on\w+|style|class|id|data-[\w-]+|dir|align|width|height)="[^"]*"/gi, '')
    .replace(/\s(on\w+|style|class|id)='[^']*'/gi, '')
    .replace(/<span>\s*<\/span>/gi, '')
    .replace(/<span>([\s\S]*?)<\/span>/gi, '$1')
    .replace(/<p>\s*(&nbsp;|\s)*<\/p>/gi, '')
    .replace(/href="\/\/aathilife\.com/gi, 'href="')
    .replace(new RegExp(`href="${STORE_HOST.source}`, 'gi'), 'href="')
    .replace(/<a /gi, '<a ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
const text = (html = '') =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1') // left behind where inline links were stripped
    .trim();
const money = (v) => (v == null || v === '' ? null : Math.round(parseFloat(v) * 100) / 100);
const img = (i) => (i ? { src: i.src.split('?')[0], w: i.width || 0, h: i.height || 0, alt: i.alt || '' } : null);

async function main() {
  console.log(`▸ Syncing catalogue from ${STORE}`);
  const rawProducts = await paged(`${STORE}/products.json`, 'products');
  console.log(`  products: ${rawProducts.length}`);
  const rawCollections = await paged(`${STORE}/collections.json`, 'collections');
  console.log(`  collections: ${rawCollections.length}`);

  const index = new Map(rawProducts.map((p, i) => [p.handle, i]));

  // Ordered membership for every collection (preserves merchandised sort order)
  let failed = 0;
  const membership = await pool(rawCollections, 2, async (c) => {
    try {
      const list = await paged(`${STORE}/collections/${c.handle}/products.json`, 'products');
      return list.map((p) => index.get(p.handle)).filter((i) => i !== undefined);
    } catch (e) {
      console.warn(`  ! ${c.handle}: ${e.message}`);
      failed++;
      return [];
    }
  });
  if (failed) throw new Error(`${failed} collection product lists failed to load`);

  const collections = rawCollections.map((c, i) => ({
    handle: c.handle,
    title: c.title.trim(),
    description: text(c.description || c.body_html || ''),
    image: c.image ? { src: c.image.src.split('?')[0], w: c.image.width || 0, h: c.image.height || 0, alt: c.image.alt || c.title } : null,
    updated: c.updated_at,
    p: membership[i],
  }));

  const products = rawProducts.map((p) => {
    const prices = p.variants.map((v) => money(v.price));
    const price = Math.min(...prices);
    const cheapest = p.variants[prices.indexOf(price)];
    const compareAt = money(cheapest.compare_at_price);
    return {
      id: p.id,
      handle: p.handle,
      title: p.title.trim(),
      price,
      maxPrice: Math.max(...prices),
      compareAt: compareAt && compareAt > price ? compareAt : null,
      available: p.variants.some((v) => v.available),
      image: img(p.images[0]),
      image2: img(p.images[1]),
      type: p.product_type || '',
      vendor: p.vendor || 'AathiLife',
      tags: p.tags,
      variants: p.variants.length,
      vid: p.variants[0].id,
      created: p.published_at || p.created_at,
      cod: !p.tags.some((t) => /no[\s-]?cod/i.test(t)),
    };
  });

  await fs.mkdir(path.join(OUT, 'products'), { recursive: true });
  await fs.writeFile(
    path.join(OUT, 'catalog.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), source: STORE, products, collections }),
  );

  // Product detail files
  const live = new Set();
  await pool(rawProducts, 16, async (p) => {
    live.add(`${p.handle}.json`);
    const detail = {
      id: p.id,
      handle: p.handle,
      title: p.title.trim(),
      body: sanitize(p.body_html || ''),
      vendor: p.vendor || 'AathiLife',
      type: p.product_type || '',
      tags: p.tags,
      created: p.published_at || p.created_at,
      updated: p.updated_at,
      options: p.options.map((o) => ({ name: o.name, values: o.values })),
      variants: p.variants.map((v) => ({
        id: v.id,
        title: v.title,
        options: [v.option1, v.option2, v.option3].filter((x) => x != null),
        sku: v.sku || null,
        price: money(v.price),
        compareAt: money(v.compare_at_price),
        available: v.available,
        grams: v.grams || 0,
        image: v.featured_image ? v.featured_image.src.split('?')[0] : null,
      })),
      images: p.images.map(img),
      cod: !p.tags.some((t) => /no[\s-]?cod/i.test(t)),
    };
    await fs.writeFile(path.join(OUT, 'products', `${p.handle}.json`), JSON.stringify(detail));
  });
  // prune products that no longer exist
  for (const f of await fs.readdir(path.join(OUT, 'products'))) if (!live.has(f)) await fs.unlink(path.join(OUT, 'products', f));

  await syncJournal();
  await syncPolicies();
  console.log('✓ Catalogue sync complete');
}

async function syncJournal() {
  const blog = 'aathi-journal';
  const atom = await get(`${STORE}/blogs/${blog}.atom`, 'text');
  const entries = [...atom.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  const pick = (e, tag) => (e.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1] || '';
  const cdata = (s) => s.replace(/^\s*<!\[CDATA\[/, '').replace(/\]\]>\s*$/, '');
  const articles = await pool(entries, 6, async (e) => {
    const url = (e.match(/<link[^>]*href="([^"]+)"/) || [])[1];
    const handle = url.split('/').pop();
    let image = null;
    let tags = [];
    try {
      const page = await get(url, 'text');
      image = ((page.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || '').replace(/^http:/, 'https:').split('?')[0] || null;
      tags = [...new Set([...page.matchAll(/\/blogs\/aathi-journal\/tagged\/([\w-]+)/g)].map((m) => m[1]))];
    } catch {}
    const content = sanitize(cdata(pick(e, 'content')));
    return {
      handle,
      blog,
      title: text(pick(e, 'title')),
      published: pick(e, 'published'),
      author: text(pick(e, 'name')) || 'Aathi Life',
      summary: text(cdata(pick(e, 'summary'))).replace(/More$/, '').trim(),
      image,
      tags,
      content,
      readMinutes: Math.max(1, Math.round(text(content).split(' ').length / 200)),
    };
  });
  articles.sort((a, b) => b.published.localeCompare(a.published));
  await fs.writeFile(path.join(OUT, 'journal.json'), JSON.stringify({ blog, title: 'Aathi Journal', articles }));
  console.log(`  journal: ${articles.length}`);
}

/** Inner HTML of the <div> opening at `start`, respecting nesting. */
function balancedDiv(html, start) {
  if (start < 0) return '';
  let depth = 0;
  const re = /<\/?div\b[^>]*>/g;
  re.lastIndex = start;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + m[0].length).replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
  }
  return '';
}

async function syncPolicies() {
  const sources = [
    { handle: 'privacy-policy', path: '/policies/privacy-policy' },
    { handle: 'refund-policy', path: '/policies/refund-policy' },
    { handle: 'shipping-policy', path: '/policies/shipping-policy' },
    { handle: 'terms-of-service', path: '/policies/terms-of-service' },
    { handle: 'contact-information', path: '/policies/contact-information' },
  ];
  const out = {};
  for (const s of sources) {
    try {
      const html = await get(STORE + s.path, 'text');
      const title = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || s.handle);
      const body = balancedDiv(html, html.indexOf('<div class="shopify-policy__body">'));
      out[s.handle] = { title, body: sanitize(body) };
    } catch (e) {
      console.warn(`  ! policy ${s.handle}: ${e.message}`);
    }
  }
  // Rich policy pages linked from the site footer (/pages/*)
  for (const handle of ['privacy-policy', 'terms-conditions', 'refund-policy']) {
    try {
      const html = await get(`${STORE}/pages/${handle}`, 'text');
      const title = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '') || handle;
      const body = balancedDiv(html, html.indexOf('<div class="aathi-rich-page__content'));
      out[`page:${handle}`] = { title, body: sanitize(body) };
    } catch (e) {
      console.warn(`  ! page ${handle}: ${e.message}`);
    }
  }
  await fs.writeFile(path.join(OUT, 'policies.json'), JSON.stringify(out));
  console.log(`  policies: ${Object.keys(out).length}`);
}

main().catch(async (err) => {
  console.error('✗ Sync failed:', err.message);
  const exists = await fs.stat(path.join(OUT, 'catalog.json')).then(() => true, () => false);
  if (SOFT && exists) {
    console.warn('  Using committed catalogue snapshot.');
    process.exit(0);
  }
  process.exit(1);
});
