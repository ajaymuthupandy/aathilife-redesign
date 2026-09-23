# AathiLife — Premium Redesign

A production redesign of [aathilife.com](https://aathilife.com): the complete live catalogue, content and commerce journey, presented as a natural, editorial spiritual-commerce experience with GSAP + ScrollTrigger.

**Stack:** React 18 · Vite 5 · TypeScript · GSAP 3.15 (ScrollTrigger, SplitText) · modern CSS · Vercel (static + one serverless function)

```bash
npm install
npm run sync      # pull the live catalogue from aathilife.com → public/data
npm run assets    # store original brand/editorial imagery → public/assets (WebP)
npm run dev       # http://localhost:5173
npm run build     # typecheck → vite build → SEO prerender (≈1,370 routes + sitemap)
```

## Architecture

```
scripts/        sync-catalog.mjs · sync-assets.mjs · prerender.mjs
api/            product.js — live price/stock proxy (Vercel function) · _shopify.js
public/data/    catalog.json · products/<handle>.json · journal.json · policies.json (generated)
public/assets/  logo/ hero/ banners/ categories/ zodiac/ blog/ testimonials/ story/ (generated)
src/
  animations/   gsap.ts (registration, breakpoints) · hooks.ts (useScrollReveal, useTextReveal,
                useImageReveal, useParallax, usePinnedSection, useHorizontalScroll, useGsapMatch)
  components/   Header, MegaMenu, MobileMenu, SearchOverlay, CartDrawer, Drawer, ProductCard,
                ProductListing, Accordion, ContactForm, Prose, Footer, …
  sections/     Hero, Intro, RudrakshaStory (pinned), CollectionJourney (horizontal), MaterialStory,
                ParallaxStatement, CatalogueSection, ProductRail, HomeExtras
  pages/        Home, Collection, Product, Search, Cart, Checkout, Account, Wishlist, Journal,
                Article, About, Contact, Support, Faqs, Yoga, Categories, Policy, NotFound
  data/         site.ts, navigation.ts, taxonomy.ts, content.ts, generated/ (faqs, asset manifest)
  lib/          types.ts, catalog.ts (data layer + search), store.tsx (cart/wishlist/UI),
                commerce/shopify.ts, seo.ts, image.ts, format.ts, config.ts
```

### Data layer
The live store is **Shopify**. `scripts/sync-catalog.mjs` reads only public storefront endpoints (`/products.json`, `/collections.json`, per-collection product lists, the Aathi Journal Atom feed, policy pages) and writes typed JSON. Vercel runs it on every build (`npm run vercel-build`, falling back to the committed snapshot if the store is unreachable), so **redeploying refreshes the catalogue**. Product pages additionally fetch live price and availability from `/api/product` (Shopify's JSON endpoints send no CORS headers, so this is proxied server-side).

Components only use `src/lib/catalog.ts`. To move to the Shopify Storefront API, replace the fetchers there.

### Commerce
| Step | How |
|---|---|
| Cart | Client-side (localStorage), prices refreshed from live data when the cart opens |
| Checkout / Buy now | Shopify **cart permalink** (`https://aathilife.com/cart/{variant}:{qty},…`) creates a real cart and opens the store's hosted checkout — address, shipping, COD eligibility, GST and payment are handled there |
| Account | Login / register / orders / profile / addresses hand off to Shopify customer accounts on aathilife.com |
| Contact, support, newsletter | Post to the store's native Shopify forms (`form_type=contact` / `customer`), with a WhatsApp alternative |

**Optional deeper integration (needs credentials, not included):** to show orders/addresses inside this app, add a Shopify *Customer Account API* client (OAuth public client; set `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` server-side). For a headless cart, add a *Storefront API* public token as `VITE_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` (public by design) and swap `checkoutUrl()` in `src/lib/commerce/shopify.ts` for `cartCreate`. Never put Admin API tokens in `VITE_*` variables.

### Environment variables (all optional)
| Variable | Default | Purpose |
|---|---|---|
| `SHOPIFY_STORE_URL` | `https://aathilife.com` | Source store for sync + `/api/product` |
| `VITE_PUBLIC_STORE_URL` | `https://aathilife.com` | Cart, checkout, account and form endpoints |
| `VITE_PUBLIC_SITE_URL` | `https://aathilife.com` | Canonical URLs, sitemap |
| `PUBLIC_ORIGIN` | Vercel production URL | Absolute URLs for locally hosted OG images |

## URLs & SEO
Shopify URL structure is preserved: `/collections/:handle`, `/products/:handle`, `/collections/:c/products/:handle`, `/pages/*`, `/policies/*`, `/blogs/aathi-journal/:article`, `/cart`, `/checkout`, `/account/*`, `/search`. Short aliases (`/about`, `/faqs`, `/yoga`, `/blogs`, `/products`, …) are 308-redirected in `vercel.json`. Yoga Classes (an external link to gokulyog.com on the live site) now also has its own page, `/pages/yoga-classes`.

`scripts/prerender.mjs` writes a static HTML shell per route with title, description, canonical, Open Graph, JSON-LD (Organization, WebSite, Product+Offers, CollectionPage/ItemList, BlogPosting, FAQPage, BreadcrumbList) and crawlable fallback content, plus `sitemap.xml` and `robots.txt`.

> **Preview indexing:** canonicals point to `https://aathilife.com`, and `vercel.json` sends `X-Robots-Tag: noindex` so this deployment never competes with the live store in search. **Remove that header when aathilife.com is pointed at this deployment.**

## Motion system
Declarative attributes (`data-reveal`, `data-reveal-text`, `data-reveal-image`, `data-parallax`, `data-stagger`) are wired by hooks that run inside `gsap.context` / `gsap.matchMedia`, so everything is reverted on unmount. Pins run on desktop only. Touch screens get native snap scrollers and stacked stories, and `prefers-reduced-motion` removes all motion.

## Assets
Local, optimised WebP under `public/assets`: logo and favicons (the original emblem, never redrawn), editorial photography, the homepage campaign banners, 71 category images, 12 zodiac images, 25 journal images, 17 customer testimonial screenshots and the story photography.

**Product photography** (≈1,400 images) is served from the store's own Shopify CDN at responsive widths with automatic WebP/AVIF. It stays in sync with the live catalogue, and copying it would add over 100 MB of images that go stale.

**Not retrievable:** `aathiproducts.com/images/linga.gif` (the animated linga on the live homepage story block) and the footer logo on the same host — the host did not respond. Neither is required: the story block uses original product photography, and the footer uses the primary emblem.
