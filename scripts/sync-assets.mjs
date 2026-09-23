#!/usr/bin/env node
/**
 * Asset sync — stores AathiLife's original brand, editorial, category, journal
 * and testimonial imagery locally under public/assets as optimised WebP, and
 * writes src/data/generated/assets.json (dimensions for layout-stable <img>).
 *
 * Product photography is intentionally NOT copied: it is served from the
 * store's own Shopify image CDN (responsive widths, WebP/AVIF negotiation)
 * so it always matches the live catalogue. See README → "Assets".
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public/assets');
const catalog = JSON.parse(await fs.readFile('public/data/catalog.json', 'utf8'));
const journal = JSON.parse(await fs.readFile('public/data/journal.json', 'utf8'));
const FILES = 'https://cdn.shopify.com/s/files/1/0997/4870/8632/files/';
const SHOP = 'https://aathilife.com/cdn/shop/';
const productImage = (handle, n = 0) => {
  const p = catalog.products.find((x) => x.handle === handle);
  if (!p) throw new Error(`product not found: ${handle}`);
  return n === 0 ? p.image.src : p.image2?.src || p.image.src;
};

const manifest = { categories: {}, zodiac: {}, blog: {}, story: {}, editorial: {}, banners: [], testimonials: [] };
const missing = [];

async function save(url, rel, { width = 1200, quality = 78, format = 'webp' } = {}) {
  const out = path.join(ROOT, rel);
  await fs.mkdir(path.dirname(out), { recursive: true });
  const src = url.startsWith('//') ? `https:${url}` : url;
  try {
    let buf;
    const exists = await fs.stat(out).then(() => true, () => false);
    if (!exists) {
      const res = await fetch(src.includes('cdn.shopify.com') || src.includes('/cdn/shop/') ? `${src}${src.includes('?') ? '&' : '?'}width=${Math.min(width * 2, 2400)}` : src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      const pipeline = sharp(buf, { animated: false }).rotate().resize({ width, withoutEnlargement: true });
      await (format === 'png' ? pipeline.png({ compressionLevel: 9 }) : pipeline.webp({ quality })).toFile(out);
    }
    const meta = await sharp(out).metadata();
    return { src: `/assets/${rel.replace(/\\/g, '/')}`, w: meta.width, h: meta.height };
  } catch (e) {
    missing.push(`${rel} ← ${src} (${e.message})`);
    return null;
  }
}

async function pool(items, size, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }));
}

// Logo + favicons (kept as PNG with transparency; never redrawn or distorted)
const logoUrl = `${FILES}aathilife-logo.png`;
manifest.logo = await save(logoUrl, 'logo/aathilife-emblem.png', { width: 500, format: 'png' });
await save(logoUrl, 'logo/favicon-32.png', { width: 32, format: 'png' });
await save(logoUrl, 'logo/apple-touch-icon.png', { width: 180, format: 'png' });
await save(logoUrl, 'logo/icon-512.png', { width: 512, format: 'png' });

// Editorial imagery used by the live theme
for (const [key, file] of Object.entries({ founder: 'aathi-gokul-founder.jpeg', yoga: 'aathi-gokul-yoga.jpeg', wellness: 'aathi-gokul-wellness.jpeg' })) {
  manifest.editorial[key] = await save(`${SHOP}t/16/assets/${file}`, `hero/${key}.webp`, { width: 1800, quality: 80 });
}

// Campaign banners (text is part of the artwork, so alt text reproduces it)
const banners = [
  ['aathilife-banner-welcome_7e29f48e-e2ea-40fe-a87f-608662d0652c.png', 'welcome', 'Welcome to Aathi Life — 1000+ Spiritual Products'],
  ['aathilife-banner-karungali-malai_3482a61e-139f-4574-b146-ebe21c84be30.png', 'karungali-malai', 'Karungali Maalai — Premium handcrafted yogic malas, available in multiple sacred sizes (4mm–10mm)'],
  ['aathilife-banner-karungali-gemstone.png', 'karungali-gemstone', 'Karungali and gemstone collections'],
  ['aathilife-banner-zodiac-bracelets_8786765e-bb1f-42ca-a6de-15c65d4632be.png', 'zodiac-bracelets', 'Zodiac bracelets'],
  ['aathilife-banner-gift-box.png', 'gift-box', 'AathiLife gift box'],
  ['aathilife-banner-palm-cot.png', 'palm-cot', 'Palm tree cot'],
  ['aathilife-banner-seed-balls_a7e37eca-e5ca-4d70-8b8b-b5b052f6e287.png', 'seed-balls', 'Seed balls'],
];
for (const [file, name, alt] of banners) {
  const a = await save(FILES + file, `banners/${name}.webp`, { width: 1600, quality: 82 });
  if (a) manifest.banners.push({ ...a, name, alt });
}

// Category imagery — collection images, with the header mega-menu overrides
const menuOverrides = {
  'gold-plated': `${SHOP}files/WhatsApp-Image-2026-06-29-at-10.36.49-AM-1.jpg`,
  mala: `${SHOP}files/WhatsApp-Image-2024-06-12-at-5.52.08-PM-scaled.jpg`,
  bracelet: `${SHOP}files/WhatsApp-Image-2026-03-11-at-4.11.17-PM-scaled-e1773227127848.jpg`,
  'gemstone-mala': `${SHOP}files/WhatsApp-Image-2025-12-21-at-3.36.14-PM-e1766388536481.jpg`,
  'gemstone-bracelet': `${SHOP}files/WhatsApp-Image-2026-03-11-at-4.11.17-PM-scaled-e1773227127848.jpg`,
  'sabarimala-season-essentials': `${SHOP}files/247-2474079_swami-ayyappan-hd-png-download.png`,
};
const zodiacImages = {
  'kumbha-aquarius': 'aqua_green.jpg', meshaaries: 'aries_green.jpg', katakacancer: 'cancer_gre.jpg', 'makara-capricorn': 'capri_gree.jpg',
  mithunagemini: 'gemini_green.jpg', 'simha-leo': 'leo_gre.jpg', 'tula-libra': 'libra_gre.jpg', 'meena-pisces': 'pisc_gre.jpg',
  'dhanusu-sagittarius': 'sagi_gre.jpg', 'vrischika-scorpio': 'scorpio_gre.jpg', rishabhataurus: 'taurus_green.jpg', 'kanya-virgo': 'virgo_gre.jpg',
};
const catJobs = catalog.collections
  .map((c) => [c.handle, menuOverrides[c.handle] || c.image?.src])
  .filter(([, u]) => u);
await pool(catJobs, 6, async ([handle, url]) => {
  const a = await save(url, `categories/${handle}.webp`, { width: 900 });
  if (a) manifest.categories[handle] = a;
});
await pool(Object.entries(zodiacImages), 6, async ([handle, file]) => {
  const a = await save(`${SHOP}collections/${file}`, `zodiac/${handle}.webp`, { width: 700 });
  if (a) manifest.zodiac[handle] = a;
});

// Journal
await pool(journal.articles.filter((a) => a.image), 6, async (a) => {
  const r = await save(a.image, `blog/${a.handle}.webp`, { width: 1400 });
  if (r) manifest.blog[a.handle] = r;
});

// Customer testimonials (WhatsApp review screenshots shown on the live homepage)
const reviews = ['4.52.08_PM_1', '4.52.08_PM', '4.52.07_PM_1', '4.52.08_PM_2', '4.52.06_PM_2', '4.52.05_PM', '4.52.06_PM_1', '4.52.06_PM', '4.52.07_PM_2', '4.52.07_PM', '4.52.08_PM_3', '4.52.09_PM_1', '4.52.09_PM_2', '4.52.09_PM', '4.52.10_PM_1', '4.52.10_PM_2', '4.52.10_PM'];
await pool(reviews, 6, async (r, i) => {
  const a = await save(`${SHOP}files/WhatsApp_Image_2026-09-13_at_${r}.jpg`, `testimonials/review-${String(i + 1).padStart(2, '0')}.webp`, { width: 720 });
  if (a) manifest.testimonials[i] = a;
});
manifest.testimonials = manifest.testimonials.filter(Boolean);

// Storytelling imagery (Rudraksha pinned story + material story)
const story = {
  'rudraksha-field': `${SHOP}collections/rud_sub.jpg`,
  'rudraksha-mala': productImage('rudraksha-mala-5mm-5face-108-beads'),
  'rudraksha-single': productImage('7-face-rudraksha-sapta-mukhi'),
  'rudraksha-bracelet': productImage('mahalaxmi-bracelet'),
  karungali: `${SHOP}collections/karungali_sub.jpg`,
  'red-sandalwood': `${SHOP}collections/red_sub.jpg`,
  'white-sandalwood': `${SHOP}collections/white_sand_sub.jpg`,
  spatikam: productImage('spatika-mala-with-knot-108-beads-8mm'),
  'green-jade': productImage('green-stone-emerald-shivalinga-green-jade-20-115-grm-type-b'),
  pyrite: productImage('money-magnet-pyrite-pyramid'),
  'karungali-mala': productImage('karungali-mala-8mm-108-pearls'),
};
await pool(Object.entries(story), 6, async ([k, url]) => {
  const a = await save(url, `story/${k}.webp`, { width: 1400, quality: 80 });
  if (a) manifest.story[k] = a;
});

await fs.mkdir('src/data/generated', { recursive: true });
await fs.writeFile('src/data/generated/assets.json', JSON.stringify(manifest, null, 1));
await fs.writeFile('public/assets/MISSING.txt', missing.length ? missing.join('\n') + '\n' : 'None — every referenced original asset was retrieved.\n');
console.log(`✓ assets: ${Object.keys(manifest.categories).length} categories, ${Object.keys(manifest.zodiac).length} zodiac, ${Object.keys(manifest.blog).length} blog, ${manifest.banners.length} banners, ${manifest.testimonials.length} testimonials, ${Object.keys(manifest.story).length} story`);
if (missing.length) console.warn('  missing:\n  ' + missing.join('\n  '));
