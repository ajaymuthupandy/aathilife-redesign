// Visual/functional QA of the hero: screenshots during the entrance + mid scroll-story, console errors, CLS while scrolling.
// Usage: node benchmark/hero/qa.cjs <url> <label>
const NM = process.env.USERPROFILE + '/AppData/Local/npm-cache/_npx/8003d8991b0d346b/node_modules/';
const puppeteer = require(NM + 'puppeteer-core');
const [url, label] = process.argv.slice(2);
const VPS = [ { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { name: 'tablet', width: 768, height: 1024, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1 } ];
const dir = 'benchmark/hero/shots'; require('fs').mkdirSync(dir, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
  for (const vp of VPS) {
    const p = await b.newPage(); await p.setViewport(vp);
    const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
    const bad = []; p.on('response', (r) => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()));
    await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(url, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 350)); await p.screenshot({ path: `${dir}/${label}-${vp.name}-0350ms.png` });
    await new Promise((r) => setTimeout(r, 3000)); await p.screenshot({ path: `${dir}/${label}-${vp.name}-settled.png` });
    for (let y = 0; y <= vp.height * 1.6; y += 60) { await p.mouse.wheel({ deltaY: 60 }); await new Promise((r) => setTimeout(r, 30)); }
    await new Promise((r) => setTimeout(r, 1200)); await p.screenshot({ path: `${dir}/${label}-${vp.name}-story.png` });
    for (let i = 0; i < 40; i++) { await p.mouse.wheel({ deltaY: 300 }); await new Promise((r) => setTimeout(r, 40)); }
    await new Promise((r) => setTimeout(r, 800));
    const r = await p.evaluate(() => ({ cls: +window.__cls.toFixed(4), overflowX: document.documentElement.scrollWidth > innerWidth, h1: document.querySelector('#hero-title')?.innerText.replace(/\n/g, ' / '), broken: [...document.images].filter((i) => i.complete && i.currentSrc && !i.naturalWidth).length }));
    console.log(vp.name, JSON.stringify(r), 'errors', errs.length, errs.slice(0, 3), 'bad', bad.slice(0, 3));
    await p.close();
  }
  await b.close();
})();
