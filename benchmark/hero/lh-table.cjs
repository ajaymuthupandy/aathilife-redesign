// node lh-table.cjs <lighthouse.json>... — key metrics + LCP phases per run
for (const f of process.argv.slice(2)) {
  const j = require(require('path').resolve(f)); const a = j.audits;
  const m = a.metrics.details.items[0];
  const ph = Object.fromEntries((a['largest-contentful-paint-element'].details.items[1]?.items || []).map((p) => [p.phase, Math.round(p.timing)]));
  const el = a['largest-contentful-paint-element'].details.items[0].items[0].node.nodeLabel;
  console.log(f.split('/').pop().padEnd(34), 'perf', Math.round(j.categories.performance.score * 100), '| FCP', Math.round(a['first-contentful-paint'].numericValue), 'LCP', Math.round(a['largest-contentful-paint'].numericValue), 'TBT', Math.round(a['total-blocking-time'].numericValue), 'CLS', a['cumulative-layout-shift'].numericValue.toFixed(3), 'SI', Math.round(a['speed-index'].numericValue), '| obs FCP', m.observedFirstContentfulPaint, 'obs LCP', m.observedLargestContentfulPaint, '| phases', JSON.stringify(ph), '|', el.slice(0, 40));
}
