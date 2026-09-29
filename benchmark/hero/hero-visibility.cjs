// Hero visibility timings under applied throttling (DevTools-style), cold cache per run.
// Usage: node benchmark/hero/hero-visibility.cjs <url> <runs> <mobile|desktop> [--no-js]
// Records: hero image request start/end, LCP (element + time), FCP, and the time at which the
// hero heading, lead and primary CTA first reach ≥95% effective opacity and sit ≥90% inside their mask.
const NM = process.env.USERPROFILE + '/AppData/Local/npm-cache/_npx/8003d8991b0d346b/node_modules/';
const puppeteer = require(NM + 'puppeteer-core');
const [url = 'http://localhost:3100/', runsArg = '3', mode = 'mobile'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const noJs = process.argv.includes('--no-js');
const MOBILE = { viewport: { width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36' };
const DESKTOP = { viewport: { width: 1350, height: 940, deviceScaleFactor: 1 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36' };
// DevTools throttling shares one pipe with no request prioritisation, so a Slow-4G pipe starves the
// hero behind ~35 lazy images; mobile uses a fast-4G-like pipe (9 Mbps, 100 ms RTT) + 4x CPU instead.
const NET = mode === 'mobile' ? { latency: 100, downloadThroughput: (9000 * 1024) / 8, uploadThroughput: (1500 * 1024) / 8 } : { latency: 40, downloadThroughput: (10240 * 1024) / 8, uploadThroughput: (10240 * 1024) / 8 };
const CPU = mode === 'mobile' ? 4 : 1;

const probe = () => {
  const t = { lcp: null, lcpEl: null, fcp: null };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { t.lcp = Math.round(e.startTime); t.lcpEl = e.element ? e.element.tagName + (e.element.id ? '#' + e.element.id : '') : e.url; } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') t.fcp = Math.round(e.startTime); }).observe({ type: 'paint', buffered: true });
  const opacity = (el) => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); o *= parseFloat(cs.opacity); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; } return o; };
  // fraction of the element's text lines that sit inside its own box (mask reveals slide lines up from below)
  const inMask = (el) => { const lines = el.querySelectorAll('.split-line, .hero-line > span'); if (!lines.length) return 1; const r = el.getBoundingClientRect(); let a = 0, b = 0; for (const l of lines) { const lr = l.getBoundingClientRect(); b += lr.height; a += Math.max(0, Math.min(lr.bottom, r.bottom + 2) - Math.max(lr.top, r.top - 2)); } return b ? a / b : 1; };
  const targets = { heading: () => document.querySelector('#hero-title'), lead: () => document.querySelector('#hero-title + p'), cta: () => document.querySelector('[aria-labelledby="hero-title"] a[href="/collections/all"]'), image: () => document.querySelector('[data-hero-main] img') };
  t.visible = {};
  const tick = () => {
    // nothing is on screen before the first paint
    const paint = performance.getEntriesByName('first-contentful-paint')[0];
    if (!paint) return requestAnimationFrame(tick);
    const now = Math.max(Math.round(performance.now()), Math.round(paint.startTime));
    for (const [k, f] of Object.entries(targets)) {
      if (t.visible[k] != null) continue;
      const el = f(); if (!el) continue;
      if (k === 'image' && !(el.complete && el.naturalWidth)) continue;
      if (opacity(el) >= 0.95 && inMask(el) >= 0.9) t.visible[k] = now;
    }
    if (Object.keys(t.visible).length < 4) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  window.__hero = t;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-first-run'] });
  // warm the GPU process so the first measured run is not a cold-start outlier
  { const p = await browser.newPage(); await p.goto('about:blank'); await p.close(); }
  const out = [];
  for (let r = 0; r < +runsArg; r++) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.emulate(mode === 'mobile' ? MOBILE : DESKTOP);
    await page.setJavaScriptEnabled(!noJs);
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, ...NET });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const reqs = new Map();
    let t0 = null;
    cdp.on('Network.requestWillBeSent', (e) => { if (t0 == null && e.type === 'Document') t0 = e.timestamp; reqs.set(e.requestId, { url: e.request.url, start: e.timestamp, prio: e.request.initialPriority }); });
    cdp.on('Network.loadingFinished', (e) => { const q = reqs.get(e.requestId); if (q) { q.end = e.timestamp; q.bytes = e.encodedDataLength; } });
    await page.evaluateOnNewDocument(probe);
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await new Promise((res) => setTimeout(res, 4000));
    const h = noJs ? null : await page.evaluate(() => window.__hero);
    const hero = [...reqs.values()].find((q) => /rudraksha-field/.test(q.url));
    const rel = (ts) => (ts == null || t0 == null ? null : Math.round((ts - t0) * 1000));
    // with JS disabled the probe can't run: check content in the DOM instead
    const staticCheck = noJs ? await page.evaluate(() => ({ h1: document.querySelector('#hero-title')?.textContent, cta: !!document.querySelector('a[href="/collections/all"]'), img: !!document.querySelector('[data-hero-main] img')?.complete })) : null;
    out.push({ run: r + 1, fcp: h?.fcp, lcp: h?.lcp, lcpEl: h?.lcpEl, visible: h?.visible, heroImg: hero && { url: hero.url.replace(/^https?:\/\/[^/]+/, ''), prio: hero.prio, start: rel(hero.start), end: rel(hero.end), kb: Math.round((hero.bytes || 0) / 1024) }, staticCheck });
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(out, null, 1));
})();
