// Functional QA across viewports. Usage: node benchmark/qa.mjs <baseUrl> [outDir]
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
const extBase = join(homedir(), '.vscode/extensions');
const ext = readdirSync(extBase).filter((d) => d.startsWith('danielsanmedium.dscodegpt-')).sort().pop();
const { chromium } = createRequire(join(extBase, ext, 'standalone') + '/')('patchright');

const base = (process.argv[2] || 'http://localhost:3100').replace(/\/$/, '');
const out = process.argv[3] || 'benchmark/qa';
mkdirSync(out, { recursive: true });
const results = [];
const record = (vp, name, pass, detail = '') => {
  results.push({ vp, name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} [${vp}] ${name}${detail ? ' — ' + detail : ''}`);
};
const b = await chromium.launch({ headless: true });

async function page(vp, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.w < 1024, hasTouch: vp.w < 1024, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('console', (m) => m.type() === 'error' && p.errors.push(m.text().slice(0, 200)));
  p.on('pageerror', (e) => p.errors.push('pageerror ' + String(e).slice(0, 200)));
  return p;
}
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const VPS = [
  { name: 'desktop', w: 1440, h: 900 },
  { name: 'tablet', w: 768, h: 1024 },
  { name: 'mobile', w: 390, h: 844 },
];
const PAGES = ['/', '/collections/all', '/collections/karungali', '/collections/lord-shiva', '/collections/divine-collections', '/pages/shop-categories', '/pages/about', '/pages/faqs', '/blogs/aathi-journal', '/search?q=karungali', '/cart'];

for (const vp of VPS) {
  const p = await page(vp);
  // pages load, no overflow, no console errors
  for (const path of PAGES) {
    const r = await p.goto(base + path, { waitUntil: 'load' });
    await p.waitForTimeout(800);
    const ov = await overflow(p);
    record(vp.name, `load ${path}`, r.status() === 200 && ov <= 0, `status ${r.status()}, overflow ${ov}px`);
  }
  // product page from a card
  await p.goto(base + '/collections/lord-shiva', { waitUntil: 'load' });
  const firstProduct = await p.locator('main a[href^="/products/"]').first().getAttribute('href');
  const pr = await p.goto(base + firstProduct, { waitUntil: 'load' });
  record(vp.name, 'product page from Lord Shiva collection', pr.status() === 200 && (await p.locator('h1').count()) > 0, firstProduct);

  // home interactions
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  if (vp.w >= 1024) {
    const nav = await p.locator('header nav a').allInnerTexts();
    record(vp.name, 'primary nav links', nav.length >= 8, nav.join(' | ').replace(/\s+/g, ' '));
    await p.getByRole('button', { name: /categories menu/i }).first().click();
    await p.waitForTimeout(600);
    const divineInMenu = await p.getByRole('button', { name: /Divine Collections/i }).count() + (await p.getByText('Divine Collections', { exact: true }).count());
    record(vp.name, 'mega menu opens and lists Divine Collections group', divineInMenu > 0);
    await p.keyboard.press('Escape');
  } else {
    await p.getByRole('button', { name: /open menu/i }).click();
    await p.waitForTimeout(700);
    const dialog = p.getByRole('dialog');
    const visible = await dialog.first().isVisible().catch(() => false);
    record(vp.name, 'mobile menu opens', visible);
    await p.screenshot({ path: join(out, `${vp.name}-menu.png`) });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
  }
  // search overlay
  await p.getByRole('button', { name: /search/i }).first().click();
  await p.waitForTimeout(500);
  const box = p.getByRole('searchbox').or(p.locator('input[type=search]')).first();
  await box.fill('rudraksha');
  await p.waitForTimeout(1200);
  const hits = await p.locator('[role=dialog] a[href^="/products/"]').count();
  record(vp.name, 'search overlay returns products for "rudraksha"', hits > 0, `${hits} product links`);
  await p.screenshot({ path: join(out, `${vp.name}-search.png`) });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);

  // add to cart from the Divine → Top moving rail card
  const card = p.locator('#rail-top').locator('xpath=ancestor::section').locator('article').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover().catch(() => {});
  const add = card.getByRole('button', { name: /^Add .* to cart$/ });
  if (await add.count()) {
    await add.click({ force: true });
    await p.waitForTimeout(900);
    const cartLabel = await p.getByRole('button', { name: /Cart, \d+ item/ }).first().getAttribute('aria-label').catch(() => '');
    record(vp.name, 'add to cart from product card', /Cart, [1-9]/.test(cartLabel || ''), cartLabel || 'no cart button label');
  } else record(vp.name, 'add to cart from product card', false, 'no add button on first Top Moving card');

  record(vp.name, 'no console errors during flows', p.errors.length === 0, p.errors.slice(0, 3).join(' || '));
  await p.context().close();

  // reduced motion: no sticky holders, content visible
  const r = await page(vp, { reduce: true });
  await r.goto(base + '/', { waitUntil: 'load' });
  await r.waitForTimeout(1200);
  const rm = await r.evaluate(() => {
    const hero = document.querySelector('[data-hero-pin]');
    const hidden = [...document.querySelectorAll('[data-reveal],[data-reveal-text]')].filter((el) => getComputedStyle(el).visibility === 'hidden' || +getComputedStyle(el).opacity < 0.05).length;
    return { heroPos: getComputedStyle(hero).position, holderExtra: hero.parentElement.offsetHeight - hero.offsetHeight, hidden, height: document.documentElement.scrollHeight };
  });
  record(vp.name, 'reduced motion: no sticky/extra scroll, reveals visible', rm.heroPos !== 'sticky' && rm.holderExtra <= 1 && rm.hidden === 0, JSON.stringify(rm));
  await r.context().close();
}

// internal links on home all resolve
{
  const p = await page(VPS[0]);
  await p.goto(base + '/', { waitUntil: 'load' });
  const hrefs = [...new Set(await p.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href').split('#')[0])))].filter(Boolean);
  const bad = [];
  for (const h of hrefs) {
    const res = await p.request.get(base + h, { maxRedirects: 5 }).catch((e) => ({ status: () => 'ERR' }));
    if (res.status() !== 200) bad.push(`${h} → ${res.status()}`);
  }
  record('desktop', `home internal links resolve (${hrefs.length} unique)`, bad.length === 0, bad.join(', '));
  await p.context().close();
}

await b.close();
writeFileSync(join(out, 'qa-results.json'), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
