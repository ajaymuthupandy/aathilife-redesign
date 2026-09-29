// Groups non-image/script/css requests during a full scroll by type and URL pattern.
export default async function run(page) {
  const rows = [];
  page.on('requestfinished', async (r) => {
    const t = r.resourceType();
    if (['image', 'script', 'stylesheet', 'font', 'document'].includes(t)) return;
    try { const s = await r.sizes(); rows.push([t, r.url().replace(/\?.*/, '').replace(/^https?:\/\/[^/]+/, '').slice(0, 60), s.responseBodySize]); } catch {}
  });
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); } });
  await page.waitForTimeout(2000);
  const by = {};
  for (const [t, u, n] of rows) { const k = t + ' ' + (u.startsWith('/_next') ? '/_next/…' : u.split('/').slice(0, 2).join('/')); by[k] = by[k] || [0, 0]; by[k][0]++; by[k][1] += n; }
  return Object.entries(by).map(([k, [c, n]]) => `${k}: ${c} req, ${Math.round(n / 1024)} KB`);
}
