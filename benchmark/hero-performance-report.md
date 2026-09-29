# Hero performance report: mobile hero loading delay

**Date:** 29 September 2026 · **Branch:** `perf/hero-lcp` (commit `7e321bf`, on top of production `6079d2c`) · **Status: Vercel preview built but not yet measured** (see §6)

| | URL / build |
|---|---|
| Production (baseline on Vercel) | https://aathilife-redesign.vercel.app/ (`6079d2c`) |
| Preview (this change) | https://aathilife-redesign-9onq7u2t8-ajaymuthupandy.vercel.app (Vercel SSO-protected) |
| Local before / after | `next start` production builds of `af263a0` and of this change, same machine, same scripts |

All numbers below were measured, not estimated. Tools: Lighthouse 12.8.2 (default simulated throttling: moto g power, 4× CPU, 1.6 Mbps / 150 ms RTT), plus `benchmark/hero/hero-visibility.cjs` (real Chrome, applied throttling, cold cache). Raw JSON, traces and screenshots are in `benchmark/hero/` (git-ignored). Re-run everything with `bash benchmark/hero/run-suite.sh <label> <url>`.

---

## 1. Root cause

The "5.3 s mobile hero LCP" was **not** a slow image download. From the Lighthouse LCP breakdown and the saved trace (`before-local-mobile-1`):

| LCP phase (Lighthouse, local, before) | Time |
|---|---|
| TTFB | 456 ms |
| Resource load delay | 0 ms |
| Resource load time | 0–140 ms |
| **Render delay** | **4,760–4,900 ms (≈ 90 %)** |

The hero image is discovered in the HTML, preloaded, requested at `High` priority within 35 ms, and is only 112 KB (960 × 1280 WebP for a 412 × 761 @1.75× box, correctly sized). In the unthrottled trace it is painted **in the very first frame**: observed LCP = observed FCP ≈ 0.35–0.6 s.

Two separate things produced the problem:

1. **The metric (Lighthouse simulation).** Lighthouse's simulated LCP is the latest finish time of every request and main-thread task that completed before the observed first paint, excluding only low-priority images. The first paint lands *after* hydration, because the document is 798 KB of HTML (68 KB gzipped) with 2,838 DOM nodes. So the simulation charges the hero with all 245 KB of JS, 4 font files, 2 CSS files, and two below-the-fold product photos that were preloaded at `High` priority. That's ~690 KB on a 1.6 Mbps link, plus 4× CPU, which gives ≈ 5.3 s. A control run with every JS chunk blocked still gave 4.9 s, so JS alone is not the whole story.
2. **The real user-facing delay (hero copy).** The heading, lead and CTAs were hidden by a CSS pre-hide (`html.js:not(.motion-ready) … { opacity: 0 }`) until GSAP hydrated. Then a GSAP/SplitText intro revealed them. On a 4×-throttled phone the **heading and CTA only appeared 4.0–8.9 s after navigation** (median 5.2 s / 5.8 s), even though the photo was on screen at ~1.6 s. That is the "hero waits for JavaScript" symptom.

Also found:
- `CatalogueSection` (far below the fold on the homepage) passed `priority` to its first two cards. That emitted two `<link rel="preload">` tags for cross-origin Shopify photos (91 KB) competing with the hero image at `High` priority.
- On desktop, the GSAP intro applied a clip-path "wipe" to the photo *after* hydration. On slow machines the already-painted photo would vanish and wipe back in.

## 2. Changes

| File | Change | Why |
|---|---|---|
| `components/sections/home/Hero.tsx` | Now a **server component**: heading, lead, CTAs, image and overlays render in the initial HTML with no client JS. | Essential hero content no longer depends on hydration; less markup to hydrate. |
| `components/sections/home/HeroMotion.tsx` (new) | Small client island holding only the pinned scroll story (desktop arch → full-bleed, mobile push-in, overlay, veil). Logic unchanged, including upstream `SCRUB.story` and the scroll-cue pause from `6079d2c`. | Keeps the scroll story as a progressive enhancement. |
| `app/globals.css` | Hero entrance moved to **CSS keyframes** that start at first paint: masked title lines (`.hero-line`), staggered copy (`.hero-rise`), photo settling from a 1.25 zoom (`.hero-settle`). Same durations, delays and easings as the old GSAP intro. Hero removed from the JS-gated pre-hide. | The entrance no longer waits for JS; with reduced motion everything is simply shown. |
| `app/globals.css` / `Hero.tsx` | **Removed the desktop clip-path wipe** on the photo. | Tried as CSS first: it kept the LCP photo clipped for 1.6 s, desktop LCP went 1.06 → 1.29 s and the lead paragraph became the LCP element at ~2.1 s. |
| `components/sections/home/CatalogueSection.tsx` | Dropped `priority` on homepage catalogue cards. | Removes two high-priority preloads of below-the-fold photos. |
| `eslint.config.mjs`, `.gitignore`, `benchmark/hero/*` | Measurement harness; raw outputs git-ignored. | Reproducible measurements. |

Unchanged: hero image asset and srcset (already correctly sized), fonts (all four files are used above the fold), GSAP bundle.

## 3. Local results (same machine, same conditions)

Before = `af263a0`, after = this change on the same base. Lighthouse medians of 3 mobile / 2 desktop runs.

### Lighthouse (simulated throttling)

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| Performance score | 72 / 73 / 74 | **74 / 78 / 78** | 97 / 97 | **99 / 99** |
| FCP | 1.37 s | 1.36 s | 0.37 s | 0.37 s |
| LCP | 5.33 s | 5.20 s | 1.06 s | **0.99 s** |
| TBT | 292 ms | **182 ms** | 98 ms | **35 ms** |
| CLS | 0 | 0 | 0 | 0 |
| Speed Index | 2.43 s | 2.47 s | 0.94 s | **0.69 s** |
| Observed (unthrottled) LCP | 0.44 s | 0.46 s | 0.58 s | 0.42 s |

### Real hero visibility (Chrome, 4× CPU, 9 Mbps / 100 ms RTT, cold cache; median of 3)

Time from navigation until each element is ≥ 95 % opaque and inside its mask:

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| Hero image request start → end | 194 → 657 ms | 143 → 498 ms | 68 → 383 ms | 59 → 295 ms |
| LCP (hero image) | 1,648 ms | **1,132 ms** | 536 ms | 548 ms |
| Heading visible | 5,176 ms | **1,486 ms** | 1,333 ms | **921 ms** |
| Lead visible | 5,706 ms | **2,254 ms** | 1,850 ms | 1,671 ms |
| Primary CTA visible | 5,817 ms | **2,351 ms** | 1,950 ms | 1,771 ms |

After the change, the remaining lead/CTA times are the intentional staggered CSS entrance (0.45–0.75 s delay + 1.1 s rise, same as the original design), not JavaScript.

With **JavaScript disabled**, before and after both deliver the heading ("Welcome to Aathi Life"), the CTA and the image in the initial HTML. After the change they also animate in without JS; before, they stayed hidden until a 2.5 s CSS fallback.

## 4. Vercel results

| Metric (mobile, Lighthouse) | Production `6079d2c` (before) | Preview `7e321bf` (after) |
|---|---|---|
| Performance score | 73 / 70 / 72 | **not measured** |
| LCP | 6.76 s (5.76–9.03 s) | not measured |
| TBT | 157 ms | not measured |
| CLS | 0 | not measured |

| Metric (desktop, Lighthouse) | Production (before) | Preview (after) |
|---|---|---|
| Performance score | 98 / 99 | not measured |
| LCP | 1.07 s | not measured |

| Real hero visibility, production (before) | Mobile | Desktop |
|---|---|---|
| Hero image request start → end | 260 → 926 ms | 195 → 653 ms |
| LCP | 1,772 ms | 716 ms |
| Heading / lead / CTA visible | 2,943 / 3,489 / 3,589 ms | 1,414 / 1,931 / 2,032 ms |

Production mobile LCP varies widely between runs (5.8–9.0 s), mostly from network timing to the Vercel edge. Compare means over 5+ runs rather than single runs when the preview is measured.

## 5. Visual and functional QA (local, final code)

- Mobile 390 px, tablet 768 px, desktop 1440 px: layout, typography, image crop and spacing match the original. Screenshots at 350 ms, settled, and mid-story are in `benchmark/hero/shots/`.
- Scroll story (desktop arch → full bleed + "Rooted in tradition" overlay; mobile push-in and hand-off) works.
- 0 console errors, 0 failed requests, 0 broken images, no horizontal overflow, **CLS 0 while wheel-scrolling** through the page on all three viewports.
- Typecheck and lint pass (one pre-existing warning in `benchmark/qa.mjs`).

**Regressions / deliberate differences:**
- The desktop arch no longer "wipes up" on load; it settles from a zoom, like mobile. This was removed because it hid the LCP element.
- The title reveal is now two fixed CSS lines instead of SplitText measuring lines at runtime. The title is exactly two lines ("Welcome to" / "Aathi Life") at every breakpoint, so it looks the same.
- The entrance now starts at first paint instead of at hydration, so on slow phones it plays seconds earlier. This is the intended change.

## 6. Not yet done: preview measurement

The branch deployed successfully as a Vercel preview, but the preview URL is behind Vercel SSO (Deployment Protection). Lighthouse needs either:
- a temporary **Protection Bypass for Automation** secret on the project (revoked after measuring), or
- a share link from the Vercel dashboard ("Share" on the deployment), or
- temporarily turning protection off for previews.

Creating the bypass secret was blocked by a permissions check, and the Vercel connector cannot access this deployment. **Until the preview is measured, the Vercel improvement is not claimed.** Once access exists: `bash benchmark/hero/run-suite.sh after-vercel <preview-url>` (the header or cookie must be added to the Lighthouse call).

## 7. Remaining bottlenecks and recommendations

The simulated mobile LCP (~5.2 s) will stay high as long as the first paint happens after hydration JS has executed. In order of expected impact:

1. **Load GSAP after first paint** (dynamic `import()` in the motion hooks). It's ~47 KB gzipped of the 245 KB initial JS and most of the hydration-time work on the homepage. This touches every animated section, so it should be coordinated with the ongoing scroll-performance work.
2. **Shrink the homepage document** (798 KB HTML; 245 KB of it is the inline RSC payload; 2,838 DOM nodes). Pass slimmer product summaries to client rails, avoid sending the full collection list to both `Header` and `MobileMenu`, and consider `content-visibility: auto` for sections below the scroll stories. That last one needs care: ScrollTrigger offsets depend on section heights.
3. **Hero image format:** an AVIF bucket for the hero would roughly halve its 112 KB. It sits under a dark gradient on mobile, so a lower quality is not visible either.
4. **Measure on a real mid-range Android over 4G** (or Vercel Speed Insights RUM data) before optimising further. The lab simulation over-attributes JS to the hero here.
