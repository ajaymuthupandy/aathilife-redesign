// CLS during realistic mouse-wheel scrolling (100px notches), top to bottom.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { readdirSync } from 'node:fs';
const extBase = join(homedir(), '.vscode/extensions');
const ext = readdirSync(extBase).filter((d) => d.startsWith('danielsanmedium.dscodegpt-')).sort().pop();
const { chromium } = createRequire(join(extBase, ext, 'standalone') + '/')('patchright');
const [url, w = '1440', h = '900', reduce] = process.argv.slice(2);
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: +w, height: +h }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(3000);
await p.evaluate(() => { window.__ls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push([e.value, e.hadRecentInput, e.startTime]); }).observe({ type: 'layout-shift' }); });
await p.mouse.move(+w / 2, +h / 2);
let last = -1;
for (let i = 0; i < 600; i++) {
  await p.mouse.wheel(0, 100);
  await p.waitForTimeout(40);
  if (i % 20 === 0) { const y = await p.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? -2 : scrollY); if (y === -2 || y === last) break; last = y; }
}
await p.waitForTimeout(1500);
const r = await p.evaluate(() => {
  const ls = window.__ls.filter((e) => !e[1]);
  // CWV-style: max session window (gap < 1s, window <= 5s)
  let best = 0, cur = 0, start = 0, prev = -1e9;
  for (const [v, , t] of ls) { if (t - prev > 1000 || t - start > 5000) { cur = 0; start = t; } cur += v; prev = t; best = Math.max(best, cur); }
  return { entries: ls.length, sum: +ls.reduce((a, e) => a + e[0], 0).toFixed(3), cwvCLS: +best.toFixed(3), height: document.documentElement.scrollHeight };
});
console.log(JSON.stringify(r));
await b.close();
