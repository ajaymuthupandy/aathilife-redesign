// Lists the largest layout-shift entries (with source nodes) while scrolling a page.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { readdirSync } from 'node:fs';
const extBase = join(homedir(), '.vscode/extensions');
const ext = readdirSync(extBase).filter((d) => d.startsWith('danielsanmedium.dscodegpt-')).sort().pop();
const { chromium } = createRequire(join(extBase, ext, 'standalone') + '/')('patchright');
const [url, w = '1440', h = '900'] = process.argv.slice(2);
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(3000);
const res = await p.evaluate(async () => {
  const entries = [];
  const desc = (n) => { if (!n) return '?'; const el = n.nodeType === 1 ? n : n.parentElement; if (!el) return '#text'; const sec = el.closest('section,footer,header,[data-pin-wrap]'); return `${el.tagName}.${String(el.className).slice(0, 50)} in ${sec ? sec.tagName + '[' + (sec.getAttribute('aria-labelledby') || sec.id || String(sec.className).slice(0, 30)) + ']' : '-'}`; };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) entries.push({ v: e.value, t: Math.round(e.startTime), y: Math.round(scrollY), inp: e.hadRecentInput, src: e.sources.map((s) => desc(s.node)).slice(0, 3) }); }).observe({ type: 'layout-shift' });
  const H = () => document.documentElement.scrollHeight;
  for (let y = 0; y < H(); y += 120) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
  await new Promise((r) => setTimeout(r, 1000));
  const total = entries.filter((e) => !e.inp).reduce((a, e) => a + e.v, 0);
  const bySrc = {};
  for (const e of entries) for (const s of e.src) bySrc[s] = (bySrc[s] || 0) + e.v;
  return { total: +total.toFixed(3), n: entries.length, top: Object.entries(bySrc).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${v.toFixed(3)}  ${k}`), biggest: entries.sort((a, b) => b.v - a.v).slice(0, 6) };
});
console.log(JSON.stringify(res, null, 1));
await b.close();
