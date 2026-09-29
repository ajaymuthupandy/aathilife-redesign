// node summarize.cjs <file.json>... — one line per run of hero-visibility output
for (const f of process.argv.slice(2)) {
  console.log(f);
  for (const r of require(require('path').resolve(f))) console.log('  FCP', r.fcp, 'LCP', r.lcp, r.lcpEl, '| img', r.heroImg && [r.heroImg.url.split('/').pop(), r.heroImg.prio, r.heroImg.start + '→' + r.heroImg.end + 'ms', r.heroImg.kb + 'KB'].join(' '), '| visible', JSON.stringify(r.visible));
}
