// Screenshots at given scroll offsets (px or fractions of a section) to verify scroll-driven stories.
// Usage: node benchmark/frames.mjs <url> <w> <h> <outDir> <selector:frac,frac,...> [...]
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { readdirSync, mkdirSync } from 'node:fs';
const extBase = join(homedir(), '.vscode/extensions');
const ext = readdirSync(extBase).filter((d) => d.startsWith('danielsanmedium.dscodegpt-')).sort().pop();
const { chromium } = createRequire(join(extBase, ext, 'standalone') + '/')('patchright');
const [url, w, h, out, ...specs] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: +w < 1024, hasTouch: +w < 1024 });
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(2500);
for (const spec of specs) {
  const i = spec.lastIndexOf(':'); const sel = spec.slice(0, i); const fracs = spec.slice(i + 1);
  for (const f of fracs.split(',')) {
    const y = await p.evaluate(([sel, f]) => {
      const el = document.querySelector(sel);
      if (!el) return -1;
      const r = el.getBoundingClientRect();
      const top = r.top + scrollY;
      return Math.round(top + (r.height - innerHeight) * +f);
    }, [sel, f]);
    if (y < 0) { console.log('missing', sel); continue; }
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(1800);
    const name = `${sel.replace(/[^a-z0-9]+/gi, '_')}-${f}.png`;
    await p.screenshot({ path: join(out, name) });
    console.log(name, y);
  }
}
await b.close();
