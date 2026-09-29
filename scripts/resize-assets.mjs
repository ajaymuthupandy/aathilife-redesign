#!/usr/bin/env node
/**
 * Responsive widths for local imagery — writes smaller WebP copies of every
 * photo under public/assets into public/assets/_w/ (generated, git-ignored):
 *
 *   public/assets/categories/mala.webp → public/assets/_w/categories/mala-320.webp, -640, -960
 *
 * lib/image-loader.ts maps next/image's requested width onto these buckets, so
 * a 160px category circle downloads a 320px file instead of the 900px master.
 * A bucket at or above the master's width is a copy of the master, so every
 * bucket always exists. Idempotent: skips outputs newer than their source.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public/assets');
const OUT = path.join(ROOT, '_w');
/** Keep in sync with WIDTHS in lib/image-loader.ts. */
const WIDTHS = [320, 640, 960];
const DIRS = ['banners', 'blog', 'categories', 'hero', 'story', 'testimonials', 'zodiac'];

let written = 0;
let skipped = 0;
for (const dir of DIRS) {
  const files = (await fs.readdir(path.join(ROOT, dir)).catch(() => [])).filter((f) => f.endsWith('.webp'));
  await fs.mkdir(path.join(OUT, dir), { recursive: true });
  await Promise.all(
    files.map(async (file) => {
      const src = path.join(ROOT, dir, file);
      const srcTime = (await fs.stat(src)).mtimeMs;
      const { width: masterWidth = 0 } = await sharp(src).metadata();
      for (const w of WIDTHS) {
        const out = path.join(OUT, dir, file.replace(/\.webp$/, `-${w}.webp`));
        const outTime = await fs.stat(out).then((s) => s.mtimeMs, () => 0);
        if (outTime > srcTime) {
          skipped++;
          continue;
        }
        // bucket at or above the master's width: the master itself is already the best file
        if (masterWidth <= w) {
          await fs.copyFile(src, out);
          const now = new Date();
          await fs.utimes(out, now, now); // copies keep the master's mtime; mark them fresh
        }
        else await sharp(src).resize({ width: w }).webp({ quality: 74 }).toFile(out);
        written++;
      }
    }),
  );
}
// the emblem is shown at 38–96px (header, footer) but its master is a 500px PNG
{
  const src = path.join(ROOT, 'logo', 'aathilife-emblem.png');
  const out = path.join(OUT, 'logo', 'aathilife-emblem-192.webp');
  const [srcTime, outTime] = await Promise.all([fs.stat(src).then((s) => s.mtimeMs, () => 0), fs.stat(out).then((s) => s.mtimeMs, () => 0)]);
  if (srcTime && outTime <= srcTime) {
    await fs.mkdir(path.dirname(out), { recursive: true });
    await sharp(src).resize({ width: 192 }).webp({ quality: 90, alphaQuality: 100 }).toFile(out);
    written++;
  }
}
console.log(`✓ Responsive asset widths: ${written} written, ${skipped} up to date → public/assets/_w`);
