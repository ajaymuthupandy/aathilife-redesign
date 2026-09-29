// Benchmark capture: screenshots + structural/perf metrics per site per viewport.
// Usage: node benchmark/capture.mjs <label> <url> [outDir] [--no-full]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { readdirSync } from 'node:fs';

const extBase = join(homedir(), '.vscode/extensions');
const ext = readdirSync(extBase).filter((d) => d.startsWith('danielsanmedium.dscodegpt-')).sort().pop();
const { chromium } = createRequire(join(extBase, ext, 'standalone') + '/')('patchright');

const [label, url, outArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const noFull = process.argv.includes('--no-full');
const out = outArg || join('benchmark', 'screenshots', label);
mkdirSync(out, { recursive: true });

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'tablet', width: 768, height: 1024, mobile: true },
  { name: 'mobile', width: 390, height: 844, mobile: true },
];

const browser = await chromium.launch({ headless: true });
const results = {};

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const failed = [];
  const bytes = { script: 0, image: 0, stylesheet: 0, font: 0, document: 0, other: 0 };
  let requests = 0;
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text().slice(0, 300)));
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + String(e).slice(0, 300)));
  page.on('requestfailed', (r) => failed.push(`${r.failure()?.errorText} ${r.url().slice(0, 160)}`));
  page.on('requestfinished', async (r) => {
    requests++;
    try {
      const s = await r.sizes();
      const t = r.resourceType();
      const k = t in bytes ? t : 'other';
      bytes[k] += s.responseBodySize + s.responseHeadersSize;
    } catch {}
  });

  const vitals = () => page.evaluate(() => new Promise((res) => {
    let lcp = 0, cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => res({ lcp: Math.round(lcp), cls: +cls.toFixed(4) }), 300);
  }));

  const t0 = Date.now();
  const resp = await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch((e) => ({ status: () => 'ERR ' + e.message }));
  const loadWall = Date.now() - t0;
  await page.waitForTimeout(2500);

  const v0 = await vitals();
  const timing = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return {
      ttfb: Math.round(n.responseStart),
      domContentLoaded: Math.round(n.domContentLoadedEventEnd),
      load: Math.round(n.loadEventEnd),
      fcp: fcp ? Math.round(fcp.startTime) : null,
      domNodes: document.getElementsByTagName('*').length,
    };
  });

  await page.screenshot({ path: join(out, `${vp.name}-fold.png`) });

  // Scroll the whole page to trigger lazy images and scroll reveals.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.7;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 180));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 800));
  });
  await page.waitForTimeout(1200);

  const audit = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const headings = [...document.querySelectorAll('main h1, main h2, h1, h2')]
      .filter((h, i, a) => a.indexOf(h) === i && vis(h))
      .map((h) => `${h.tagName}: ${h.innerText.replace(/\s+/g, ' ').trim().slice(0, 80)}`);
    const overflowers = [...document.querySelectorAll('body *')]
      .filter((el) => { const r = el.getBoundingClientRect(); return vis(el) && r.right > vw + 1 && !el.closest('[data-allow-overflow], .overflow-x-auto, [class*="overflow-x"], [style*="overflow"]'); })
      .slice(0, 8)
      .map((el) => `${el.tagName}.${String(el.className).slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)}`);
    const imgs = [...document.images];
    const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.src && !i.src.startsWith('data:')).map((i) => i.src.slice(0, 140));
    const oversized = imgs
      .filter((i) => i.naturalWidth && i.getBoundingClientRect().width > 0 && i.naturalWidth > i.getBoundingClientRect().width * devicePixelRatio * 2.5)
      .slice(0, 10)
      .map((i) => `${i.naturalWidth}px for ${Math.round(i.getBoundingClientRect().width)}px ${i.currentSrc.slice(0, 100)}`);
    const navLinks = [...document.querySelectorAll('header a, header button')].filter(vis).map((a) => (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 40);
    const smallTargets = [...document.querySelectorAll('a, button')].filter((el) => { const r = el.getBoundingClientRect(); return vis(el) && r.width > 0 && (r.width < 24 || r.height < 24); }).length;
    return {
      title: document.title,
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: vw,
      horizontalOverflow: document.documentElement.scrollWidth > vw,
      pageHeight: document.documentElement.scrollHeight,
      headings,
      overflowers,
      images: imgs.length,
      broken,
      oversized,
      navLinks,
      smallTargets,
    };
  });

  timing.lcp = v0.lcp; timing.clsAtLoad = v0.cls; audit.clsAfterScroll = (await vitals()).cls;
  if (!noFull) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: join(out, `${vp.name}-full.png`), fullPage: true, timeout: 120000 }).catch((e) => (audit.fullShotError = e.message));
  }

  results[vp.name] = { status: resp?.status?.(), loadWall, timing, requests, kb: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)])), consoleErrors: consoleErrors.slice(0, 15), failed: failed.slice(0, 15), ...audit };
  await ctx.close();
  console.error(`${label} ${vp.name} done`);
}

await browser.close();
writeFileSync(join(out, 'metrics.json'), JSON.stringify({ label, url, at: new Date().toISOString(), results }, null, 2));
console.log(JSON.stringify(results, null, 1).slice(0, 200) + '...');
