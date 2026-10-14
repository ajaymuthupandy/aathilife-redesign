# AathiLife Redesign — Audit, Optimisation & Benchmark

**Date:** 29 September 2026 · **Project:** `D:\aathi` (branch `main`, uncommitted working tree) · **Not deployed.**

| | URL |
|---|---|
| Original | https://aathilife.com/ |
| Existing redesign (before this work) | commit `f08a68a` (former preview deployment, since deleted) |
| Final redesign (after this work) | local production build, `next start` on http://localhost:3100 (dev preview: http://localhost:3000) |

Everything in this report was measured with headless Chromium (Playwright/patchright) and Lighthouse 12.8.2. Anything not measured is marked **not measured**. Raw data lives in [`benchmark/`](benchmark/).

---

## 1. Original website overview

- **Platform:** Shopify storefront theme (assets under `/cdn/shop/`, public `products.json`/`collections.json` endpoints). It is **not WordPress**, which matters for §10.
- **Structure (desktop, top → bottom):** announcement bar → header (search bar, Categories/Products/Blogs/Yoga/FAQs/About) → category tab strip (All/Wood/Metal/Gender/…) with thumbnail row → hero banner carousel ("Welcome to Aathi Life, 1000+ Spiritual Products") → **Divine Collections** (8 deity idols) → Top Moving → Karungali → Rudraksham → Spatikam → Green Jade → Pyrite → Ayurvedic (all product rails) → Zodiac → More Aathi Collections (≈60-tile category grid) → Recently added → "Sacred wisdom, modern living" → Gokul Yog Recommends → Journal → Testimonials → FAQ → footer.
- **Style:** utilitarian e-commerce. Dense product cards (stock count, COD pill, GST note, Add to cart + Buy now always visible), green/amber buttons, sans-serif throughout, almost no motion.
- **Mobile:** search bar and category tabs are visible above the fold, so shoppers reach products immediately.

## 2. Existing redesign overview

- **Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, GSAP 3.15 (ScrollTrigger, SplitText, `@gsap/react`). The live Shopify catalogue is synced into JSON at build time (1,192 products, 136 collections) and checkout goes through Shopify cart permalinks.
- **Style:** premium editorial. Cormorant Garamond + DM Sans, forest/paper palette, arch-shaped imagery, scroll-driven storytelling.
- **Motion system:** a declarative `data-reveal*` contract (`components/animations/hooks.ts`), batched ScrollTriggers, `gsap.matchMedia` breakpoints, and a full `prefers-reduced-motion` path. There were **four pinned scroll stories**: Hero, Rudraksham story, Collection journey (horizontal) and Sacred materials.
- **Quality going in:** already strong. No console errors, no broken images, no horizontal overflow, 132 working internal links, and add-to-cart/buy-now on cards (hover on desktop, icon button on touch).

## 3. Technology stack

| Layer | Existing | Final |
|---|---|---|
| Framework | Next.js 16.3 (App Router, SSG for 1,387 routes) | unchanged |
| UI | React 19.3, TypeScript 5.9 | unchanged |
| Styling | Tailwind CSS 4.3 (`@theme` tokens in `app/globals.css`) | unchanged |
| Animation | GSAP 3.15 + ScrollTrigger + SplitText; **pins via ScrollTrigger `pin`** | GSAP unchanged; **pins replaced with CSS `position: sticky` stages** |
| Images | Shopify CDN via custom loader; local brand assets served **unresized** | + build-time width buckets for local assets (`scripts/resize-assets.mjs`, sharp) |
| Data | Build-time Shopify sync (`scripts/sync-catalog.mjs`) | re-synced 29 Sep (adds Divine collections) |
| Hosting | Vercel (`vercel-build` = sync + build) | `vercel-build` also generates image buckets |
| New dependencies | — | **none** |

## 4. Section-by-section comparison

| # | Original section | Existing redesign | Final redesign |
|---|---|---|---|
| 1 | Announcement bar + header + search | ✅ Announcement, full nav, mega menu, search overlay | ✅ unchanged; mega menu gains a "Divine Collections" group |
| 2 | Category tab strip + thumbnails | ≈ Mega menu + "Shop by category" rail | ≈ unchanged |
| 3 | Hero banner carousel | ✅ Editorial hero + banners kept as "Featured collections" | ✅ unchanged design; now sticky-driven |
| 4 | **Divine Collections** (8 deities) | ❌ **Missing** (collections didn't exist in the 22 Sep catalogue snapshot) | ✅ **Added** (rail, 8 deities with piece counts, "View all") |
| 5 | Top Moving Products | ✅ | ✅ |
| 6 | **Karungali Products** (flagship) | ◐ Filter chip only | ✅ **Dedicated rail restored**, same position as original |
| 7 | Rudraksham Products | ✅ Story + rail | ✅ |
| 8–11 | Spatikam / Green Jade / Pyrite / Ayurvedic rails | ◐ Filter chips in "1,192 sacred items" catalogue | ◐ unchanged (deliberate consolidation, see §11) |
| 12 | Zodiac collections | ✅ | ✅ |
| 13 | More Aathi Collections (≈60 tiles) | ≈ Collection journey + /pages/shop-categories | ≈ unchanged |
| 14 | Recently added | ✅ | ✅ |
| 15 | Sacred wisdom, modern living | ✅ Intro with founder | ✅ (a11y fix) |
| 16 | Gokul Yog Recommends | ✅ | ✅ |
| 17 | Journal | ✅ Editorial grid | ✅ |
| 18 | Testimonials | ✅ | ✅ |
| 19 | FAQ | ✅ | ✅ |
| 20 | Footer | ✅ | ✅ (lighter logo file) |

✅ equivalent or better · ◐ partial · ≈ reinterpreted · ❌ missing

## 5. Visual and functional gap analysis

Ordered by impact.

| Priority | Section | Original | Existing redesign | Gap | Fix |
|---|---|---|---|---|---|
| **P0** | Hero, Rudraksham story, Collection journey, Sacred materials | No scroll effects; CLS 0 | Four ScrollTrigger pins | Every pin enter/exit swaps `position: fixed` ↔ in-flow, and each swap registers as a ~1.0 layout shift. Measured with **real mouse-wheel scrolling**: Core-Web-Vitals-window CLS **1.0 (desktop), 0.98 (tablet), 0.87 (mobile)** on the deployed site, up to 2.93 on a local dev run. "Good" is ≤ 0.1. | ✅ Rebuilt each pin as a tall holder with a `position: sticky` stage, driven by the same scrubbed GSAP timelines. |
| **P0** | Divine Collections | Prominent, directly under hero | Missing | Whole section and 8 collections missing | ✅ Re-synced catalogue, added section + taxonomy group |
| P1 | Scroll length | 15,677 px page | Rudraksham story 90 vh/chapter, materials 70 vh/material | About 6.8 viewports of scroll-jacking on desktop; slow to reach products | ✅ Reduced to 70 vh and 50 vh (≈2.25 viewports less). Page height stayed similar only because two rails were added. |
| P1 | Image weight | 9.1 MB images (desktop) | 6.3 MB; local category/zodiac/blog masters (up to 900 px, 120 KB) served into 118–160 px slots | Wasted bytes on every visit | ✅ 320/640/960 px WebP buckets + loader mapping; logo 99 KB PNG → 13 KB WebP |
| P1 | Karungali rail | Dedicated rail right after Top Moving | Chip only | Flagship category under-exposed (it's in the page `<title>`) | ✅ Rail restored |
| P2 | Accessibility (Lighthouse) | 95 | 88 | `aria-label` on `<p>` (SplitText default); nameless "All categories" link during its reveal | ✅ Fixed → 96 |
| P2 | Mobile LCP | — | LCP element was the hero paragraph, pre-hidden until GSAP runs (7.0 s simulated) | Slow LCP | ◐ Hero photo no longer clip-hidden on < 1024 px (it's the full-bleed background there) → LCP 5.3 s. Render delay still JS-gated; see §11. |
| P3 | Mobile first screen | Search bar + category tabs + products above the fold | Immersive hero; search is an icon | Less immediate product discovery | Not changed (design intent; recommendation in §11) |
| P3 | Product cards | Stock count, COD pill, GST note, 2 visible buttons | Minimal card; actions on hover (desktop) / icon (touch) | Less information density | Not changed (functionally equivalent; verified add-to-cart works) |
| — | Console errors | 2–4 (Shopify widgets, TLS failures on 3rd-party hosts) | 0 | — | — |

## 6. Improvements implemented

All changes are uncommitted in `D:\aathi`. No deploy was done.

| Change | Files |
|---|---|
| **Sticky scroll stages instead of ScrollTrigger pins.** New `stickyDistance()` helper; `usePinnedSection` now takes `{ holder, stage }`; `useHorizontalScroll` sizes its parent holder from the track width (on `refreshInit`) and uses it as the trigger. Timelines, easing and choreography are untouched. | `components/animations/hooks.ts`, `components/sections/home/{Hero,RudrakshaStory,CollectionJourney,MaterialStory}.tsx` |
| Hero breakout offset uses `transform` instead of `left/top`, so the post-paint re-layout is not a layout shift (this regression surfaced once pin-spacer re-parenting stopped masking it; load CLS 0.146 → 0) | `Hero.tsx` |
| Shorter scroll-jacking: Rudraksham 90 → 70 vh per chapter, materials 70 → 50 vh per material; materials arch capped to the viewport height on short laptops | `RudrakshaStory.tsx`, `MaterialStory.tsx` |
| **Divine Collections** section (reuses `ScrollRail`, arch tiles with the existing outline-hover motif) + `divine` taxonomy group (appears in mega menu, mobile menu and collection breadcrumbs) | `components/sections/home/HomeExtras.tsx`, `content/taxonomy.ts`, `app/page.tsx` |
| Catalogue re-sync (`npm run sync`): 8 new deity collections + `divine-collections`; 2 new products, 1 delisted. Other product files only changed their Shopify `updated` timestamp. | `data/**` |
| Karungali Products rail after Top Moving (original's order) | `app/page.tsx` |
| **Responsive local images:** `scripts/resize-assets.mjs` writes 320/640/960 px WebP buckets to `public/assets/_w/` (git-ignored, idempotent, runs on `predev`/`prebuild`/`vercel-build`). The loader maps requested widths to buckets; `<Img>` routes resizable local files through the loader. | `scripts/resize-assets.mjs`, `lib/local-image.ts`, `lib/image-loader.ts`, `components/ui/Img.tsx`, `package.json`, `.gitignore` |
| 192 px WebP emblem for header/footer (was a 500 px, 99 KB PNG) | `Logo.tsx`, `Footer.tsx` |
| A11y: SplitText `aria: 'none'` on the Intro statement; accessible name on the journey's "All categories" card | `Intro.tsx`, `CollectionJourney.tsx` |
| Mobile/tablet hero: skip the clip-path wipe (keep the zoom settle) so the LCP photo stays painted | `Hero.tsx` |
| Removed dead `.pin-spacer` CSS (the hero holder's forest background covers the same URL-bar case) | `app/globals.css` |
| Benchmark tooling: `capture.mjs`, `cls-wheel.mjs`, `cls-trace.mjs`, `frames.mjs`, `qa.mjs`; `benchmark/` excluded from Vercel uploads | `benchmark/`, `.vercelignore` |

**Motion (framer-motion) was intentionally not added.** Every UI transition in this codebase (drawers, overlays, reveals, stories) already runs through one GSAP runtime with shared easing tokens and a single reduced-motion path. A second animation library would add bundle weight and a parallel convention without enabling anything GSAP can't already do. Its bundle cost was **not measured**.

**Reduced motion:** verified at all three viewports. With `prefers-reduced-motion: reduce`, holders add no extra height, the hero is not sticky, and 0 reveal targets stay hidden.

## 7. Screenshots

All captured at 1× DPR. Full-page captures scroll the page first to trigger lazy loading.

| Set | Desktop 1440×900 | Tablet 768×1024 | Mobile 390×844 |
|---|---|---|---|
| Original | [fold](benchmark/screenshots/original/desktop-fold.png) · [full](benchmark/screenshots/original/desktop-full.png) | [fold](benchmark/screenshots/original/tablet-fold.png) · [full](benchmark/screenshots/original/tablet-full.png) | [fold](benchmark/screenshots/original/mobile-fold.png) · [full](benchmark/screenshots/original/mobile-full.png) |
| Existing redesign | [fold](benchmark/screenshots/existing/desktop-fold.png) · [full](benchmark/screenshots/existing/desktop-full.png) | [fold](benchmark/screenshots/existing/tablet-fold.png) · [full](benchmark/screenshots/existing/tablet-full.png) | [fold](benchmark/screenshots/existing/mobile-fold.png) · [full](benchmark/screenshots/existing/mobile-full.png) |
| Final redesign | [fold](benchmark/screenshots/final/desktop-fold.png) · [full](benchmark/screenshots/final/desktop-full.png) | [fold](benchmark/screenshots/final/tablet-fold.png) · [full](benchmark/screenshots/final/tablet-full.png) | [fold](benchmark/screenshots/final/mobile-fold.png) · [full](benchmark/screenshots/final/mobile-full.png) |

Side-by-side (original · existing · final):

![Desktop above the fold](benchmark/screenshots/compare-desktop-fold.jpg)
![Mobile above the fold](benchmark/screenshots/compare-mobile-fold.jpg)

Full-page desktop comparison: [compare-desktop-fullpage.jpg](benchmark/screenshots/compare-desktop-fullpage.jpg). Also [tablet fold](benchmark/screenshots/compare-tablet-fold.jpg), and QA captures of the [mobile menu](benchmark/qa/mobile-menu.png) and [search overlay](benchmark/qa/mobile-search.png).

> Static full-page screenshots of the redesign show solid-colour bands where sticky stories live. That's the scroll track the story plays over, not missing content. Frame-by-frame scroll captures confirmed that the hero, Rudraksham, journey and materials sequences animate correctly on the sticky stages.

## 8. Performance measurements

### 8.1 Layout stability under real scrolling (Core Web Vitals CLS, max session window)

Mouse-wheel scrolling in 100 px notches from top to bottom (`benchmark/cls-wheel.mjs`, results in `benchmark/cls-wheel-results.txt`).

| Viewport | Original | Existing redesign | Final redesign |
|---|---|---|---|
| Desktop 1440×900 | 0 | **1.00** (9 shifts, sum 6.60) | **0** |
| Tablet 768×1024 | 0 | **0.98** | **0** |
| Mobile 390×844 | 0 | **0.87** | **0** |

Load-time CLS (before scrolling): 0 for all three sites in the final runs.

### 8.2 Lighthouse 12.8.2

Mobile = default simulated Moto G/slow 4G, **median of 3 runs**. Desktop = `--preset=desktop`, 1 run.

| Metric | Original | Existing redesign | Final redesign* |
|---|---|---|---|
| Mobile Performance | 44 (41–49) | 66 (65–69) | **74** (74–74) |
| Mobile LCP | 8.2 s | 7.0 s | **5.3 s** |
| Mobile FCP | 2.3 s | 1.3 s | 1.4 s |
| Mobile TBT | 1,130 ms | 390 ms | 280 ms |
| Mobile Speed Index | 3.9 s | 3.7 s | **2.4 s** |
| Mobile page weight | 5,470 KB | 2,160 KB | 2,008 KB |
| Desktop Performance | 81 | 91 | **98** |
| Desktop LCP | 1.6 s | 1.9 s | **1.0 s** |
| Desktop page weight | 4,833 KB | 2,860 KB | **1,049 KB** |
| Accessibility | 95 | 88 | **96** |
| Best Practices | 59–61 | 100 | 100 |
| SEO | 100 | 69 | 69 |

\* **Caveat:** the final build was served from `localhost`, while the other two are remote (Vercel/Shopify edge), so TTFB and network timing favour the final column. Lighthouse's simulated throttling narrows but doesn't remove that gap. Treat final-vs-existing deltas as indicative until re-measured on a Vercel preview.
SEO 69 on both redesign columns is entirely the intentional `X-Robots-Tag: noindex` preview guard (`next.config.ts`, `ALLOW_INDEXING`). It is not a defect.

### 8.3 Transfer and DOM (full scroll-through, Playwright, cold cache, 1× DPR)

| Viewport | Metric | Original | Existing | Final |
|---|---|---|---|---|
| Desktop | Image bytes | 9,088 KB | 6,330 KB | **4,201 KB** (−34 %) |
| Tablet | Image bytes | 5,033 KB | 5,594 KB | **3,425 KB** (−39 %) |
| Mobile | Image bytes | 5,088 KB | 5,471 KB | **2,638 KB** (−52 %) |
| All | JS bytes | ~1,600 KB | ~275 KB | ~275 KB (no new deps) |
| Desktop | Requests | 456 | 203 | 248 (+2 rails, more link prefetches) |
| Desktop | DOM nodes | 2,993 | 2,423 | 2,892 |
| Desktop | Page height | 15,677 px | 26,937 px | 26,691 px |
| Desktop | TTFB / FCP (unthrottled) | 294 / 580 ms | 125 / 460 ms | not comparable (localhost) |

"Other"/fetch bytes aren't comparable: local `next start` serves `/data/catalog.json` uncompressed (713 KB), while Vercel serves it Brotli-compressed (91 KB). That fetch is also lazy: it only happens when the visitor nears the catalogue section.

## 9. Responsive testing results

`benchmark/qa.mjs` against the final production build: **53 / 53 checks passed** (log: `benchmark/qa/qa-log.txt`, JSON: `benchmark/qa/qa-results.json`). The run was repeated after the last code change with the same result.

| Check | Desktop | Tablet | Mobile |
|---|---|---|---|
| 11 key pages load with HTTP 200 (home, all, karungali, lord-shiva, divine-collections, categories, about, FAQs, journal, search, cart) | ✅ | ✅ | ✅ |
| No horizontal overflow on those pages | ✅ 0 px | ✅ 0 px | ✅ 0 px |
| Product page reached from new Lord Shiva collection | ✅ | ✅ | ✅ |
| Primary nav (9 links) + mega menu lists Divine Collections | ✅ | — | — |
| Mobile menu dialog opens | — | ✅ | ✅ |
| Search overlay returns products ("rudraksha" → 8) | ✅ | ✅ | ✅ |
| Add to cart from a product card updates the cart count | ✅ | ✅ | ✅ |
| No console errors during flows | ✅ | ✅ | ✅ |
| Reduced motion: no sticky/extra scroll, all reveals visible | ✅ | ✅ | ✅ |
| All 132 unique internal links on home resolve (200 after redirects) | ✅ | | |
| Broken images | 0 | 0 | 0 |

Also verified: `tsc --noEmit` clean, `eslint` clean, `next build` succeeded (1,387 static pages).

**Not tested:** real iOS Safari/Android devices (URL-bar resize behaviour with sticky), Firefox/WebKit engines, actual Shopify checkout completion, screen-reader walkthroughs.

## 10. Elementor MCP and Angie findings

**Environment status:** no Elementor MCP or Angie connection is configured in this workspace, so neither was exercised hands-on. The WordPress connectors that are present (Novamira) point at unrelated client sites, plus a local demo site that refused the connection. They were deliberately not used. Findings below come from Elementor's official pages (retrieved 29 Sep 2026).

| Question | Finding |
|---|---|
| Can the existing AathiLife site be analysed and redesigned with them? | **No, not directly.** aathilife.com is a Shopify store. Elementor and Angie operate only inside WordPress. Using them would first require migrating the catalogue to WooCommerce (or keeping Shopify for commerce and WordPress for content). |
| Does Elementor MCP generate editable page structures? | **Yes.** Official MCP launched 23 Sep 2026 (beta from 15 Sep). It works with Claude Code/Desktop, Codex and Cursor, builds full pages in "native, editable Elementor structure", and **saves everything as a draft**. It also covers design-system classes/variables, breakpoints, theme parts (header/footer/popups) and components. |
| Limitations on existing Elementor layouts | **Atomic (v4) only.** Official FAQ: you can edit existing sites "only if they were built with atomic elements and layouts (V4). Soon the MCP will also support older Widget layouts (V3)." Most live Elementor sites are v3, so they are not editable via the MCP today. Pro widgets need an Elementor Pro plan. |
| Can Angie help with WordPress-specific tasks? | **Yes.** Angie (plugin v1.1.17, WP ≥ 6.9, PHP ≥ 7.4) is an in-dashboard agent. Angie Code generates PHP/CSS/JS snippets, custom widgets, CPTs and admin tools, previews them in a sandbox before approval, and keeps revisions. It is freemium (daily credits) and works on non-Elementor sites too. |
| Animations and custom functionality | The MCP handles layout/design-system work. Custom widgets, "apps", bulk content actions and plugin integrations **require Angie** alongside the MCP. Complex scroll storytelling like this redesign's scrubbed sticky stories would have to be custom JS via Angie Code or a custom widget. It is not a native Elementor motion effect. Motion-effect coverage in the MCP is not documented (**not verified**). |
| What integrating it into our own site-creation tool would need | (1) A WordPress target with Elementor ≥ the atomic editor and Angie installed. (2) Admin-level Application Password per site, generated from *Elementor → Elementor MCP*. (3) Our tool acting as an MCP client that writes drafts and hands review to a human. (4) A mapping from our component model to Elementor atomic elements/components and global classes/variables. (5) For custom behaviour, packaging code as Angie/Abilities-API abilities (`wp_register_ability`, Angie SDK). (6) A policy for v3 sites (read-only analysis until V3 support ships). |

Sources: [Introducing the Elementor MCP](https://elementor.com/blog/elementor-mcp-launch/) · [Elementor MCP page/FAQ](https://elementor.com/mcp/) · [Angie on WordPress.org](https://wordpress.org/plugins/angie/) · [Introducing Angie](https://elementor.com/blog/introducing-angie-agentic-ai-for-wordpress/) · [Angie SDK](https://github.com/elementor/angie-sdk) · [EMCP vs official MCP (third-party, competitor)](https://emcptools.com/emcp-vs-official-elementor-mcp/)

## 11. Unresolved issues and limitations

1. **Mobile LCP is still ~5.3 s (simulated).** About 90 % of it is render delay: the hero's copy and first paint wait on hydration plus GSAP (the CSS pre-hide of `[data-hero-fade]`). Next step: render the hero copy visible in SSR on mobile and animate only transforms, or ship a lighter hero entrance without SplitText on first paint. Re-measure on a Vercel preview.
2. **Spatikam / Green Jade / Pyrite / Ayurvedic** remain filter chips, not dedicated rails as on the original. This is deliberate, to keep an already long page from growing about 3,000 px, but it is a content-parity gap for stakeholders to decide on.
3. **Scroll-jacking remains substantial** on desktop (hero ≈ 180 vh, Rudraksham 280 vh, journey ≈ track width, materials 250 vh). Consider shortening further or offering a "skip" affordance after usability testing.
4. **Mobile first screen** has no visible search field or category tabs (the original has both). Consider a compact search pill in the hero or under the header on < 768 px.
5. Performance numbers for the final build are **localhost** measurements (see §8.2 caveat). Field data (CrUX/RUM) is **not measured**.
6. Sticky behaviour under iOS Safari's dynamic toolbar is **not device-tested**.
7. The catalogue re-sync changed ~1,190 product files, only their `updated` timestamps. That is harmless but noisy in a diff, and the Vercel build runs the same sync anyway.
8. `public/assets/_w/` (≈21 MB on disk) is generated at build time. The first `npm run dev`/`build` on a fresh clone takes a few seconds longer.

## 12. Recommendations for our AI website creation tool

1. **Measure CLS with real input, not just on load.** The existing redesign scored CLS 0 in Lighthouse and in a load-time check but 0.87–1.0 under wheel scrolling. A generator that uses scroll-pinning must include a scripted scroll pass in its QA loop.
2. **Prefer CSS `position: sticky` stages over JS pinning** for scroll stories. It gives the same visual result, no layout shifts, no pin-spacer DOM surgery (which also conflicts with React reconciliation), and native smoothness. The `stickyDistance(holder, stage)` + scrubbed-timeline pattern in `hooks.ts` is a reusable template.
3. **Diff against the live source every run.** The only fully missing section (Divine Collections) came from a stale data snapshot, not a design choice. Re-sync source data and compare section inventories (headings, link targets) automatically.
4. **Treat "consolidations" as explicit decisions.** Record when N original sections become one tabbed section, so stakeholders can accept or reject it. Don't let it pass as silent loss.
5. **Generate responsive image variants at build time** for any locally stored imagery, and wire them through the framework's image loader. It is cheap and gave a 34–52 % cut in image bytes here.
6. **Gate content visibility on JS carefully.** Pre-hiding text for reveal animations moves LCP to after hydration. Reserve pre-hide for below-the-fold content, or animate transforms only.
7. **Check platform before tool choice.** Elementor MCP/Angie fit WordPress + atomic-Elementor targets only; this source site is Shopify. Build a platform-detection step (Shopify/WordPress/Elementor v3 vs v4) into intake and route to the right generator (code-based Next.js, or Elementor drafts).
8. **Keep the benchmark harness.** `benchmark/capture.mjs`, `cls-wheel.mjs`, `frames.mjs` and `qa.mjs` are site-agnostic and can run against any URL pair.

---

## Benchmark summary

| Metric | Existing redesign | Final redesign |
|---|---|---|
| Section completeness | 10 of 16 original homepage sections with a direct equivalent, 5 partial (chips), **1 missing** (Divine Collections) | 12 direct, 4 partial (chips), **0 missing** |
| Visual consistency | High: coherent editorial system (type, palette, arch motif) | High: unchanged system; new section reuses existing rail, arch and outline-hover patterns |
| Responsive behavior | No overflow at 1440/768/390; scroll stories functional | No overflow on 11 key pages × 3 viewports; 53/53 QA checks passed; reduced motion verified |
| Functional issues | 0 console errors; add-to-cart, search, menus working; 8 deity collections unreachable | 0 console errors; all flows pass; 132/132 home links resolve; divine collections reachable from home and menus |
| Performance observations | Scroll CLS **1.00 / 0.98 / 0.87**; LH mobile 66, desktop 91; mobile LCP 7.0 s; images 6.3 MB (desktop) | Scroll CLS **0 / 0 / 0**; LH mobile 74, desktop 98*; mobile LCP 5.3 s*; images 4.2 MB (desktop) (* localhost caveat) |
| Animation quality | Rich GSAP storytelling, but pin jumps/shifts and ≈6.8 viewports of scroll-jacking | Same choreography on sticky stages (no jumps); scroll-jacking reduced ≈2.25 viewports; reduced-motion path intact |

*Measured 29 Sep 2026, 11:53–12:52 IST (about 1 hour of hands-on work).*
