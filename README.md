# AathiLife

The AathiLife storefront — the complete live catalogue, content and commerce journey of [aathilife.com](https://aathilife.com), presented as a natural, editorial spiritual-commerce experience.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS 4 · GSAP 3.15 + ScrollTrigger + SplitText (`@gsap/react`) · Vercel

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build — statically generates ~1,380 routes
npm run start      # serve the production build
npm run lint       # ESLint (next/core-web-vitals + typescript)
npm run typecheck  # tsc --noEmit
npm run sync       # refresh the catalogue snapshot from aathilife.com → data/
npm run assets     # re-download original brand/editorial imagery → public/assets (WebP)
```

## Architecture

```
app/                      routes (Server Components by default)
  layout.tsx              fonts, metadata, Organization JSON-LD, header/footer, overlays
  template.tsx            subtle page transition on client navigation
  page.tsx                home
  collections/[handle]    category & "all products" listings (filters, sort, load more)
  products/[handle]       product detail (gallery, variants, live price/stock)
  search · cart · checkout · wishlist · account · account/[view]
  blogs/aathi-journal     journal index, [article], tagged/[tag]
  pages/{about,contact,support,faqs,yoga-classes,shop-categories}
  pages/[handle]          footer policy pages       policies/[handle]  Shopify legal pages
  api/product             live price/stock proxy (the only server function)
  data/catalog.json       static browser catalogue (search, filters, wishlist)
  sitemap.ts · robots.ts · manifest.ts · not-found.tsx · error.tsx
components/
  animations/             gsap.ts (plugins, breakpoints), hooks.ts, Reveal, MotionRoot
  layout/                 Header, MegaMenu, MobileMenu, AnnouncementBar, Footer, Logo
  product/                ProductCard (+ CardActions island), ProductRail, ScrollRail, ProductView, ProductPage
  filters/                ProductListing (URL-state filters, sort, infinite load)
  category/ search/ cart/ checkout/ account/ content/ forms/
  sections/home/          Hero, Intro, RudrakshaStory (pinned), CollectionJourney (horizontal),
                          CatalogueSection, MaterialStory, ParallaxStatement, Testimonials, HomeExtras
  ui/                     Button, primitives (Eyebrow, Price, Chip, Breadcrumbs, PageHero…), Field,
                          Accordion, Drawer, Img, Icon, Prose, Toast
content/                  editorial copy (copy.ts), site details, navigation, taxonomy, FAQs
data/                     synced snapshot: catalog.json, products/*.json, journal.json, policies.json, assets.json
lib/                      types, catalog/{server,client,shared}, store (cart/wishlist/UI), seo, commerce/shopify, cn
scripts/                  sync-catalog.mjs · sync-assets.mjs
```

### Data
The live store is **Shopify**. `scripts/sync-catalog.mjs` reads only public storefront endpoints (`/products.json`, `/collections.json`, per-collection product lists, the Aathi Journal Atom feed, policy pages) and writes typed JSON to `data/`. Vercel runs it on every build (`npm run vercel-build`, keeping the committed snapshot if the store is unreachable), so **redeploying refreshes the catalogue**.

Pages read the snapshot on the server (`lib/catalog/server.ts`) and are statically generated. The browser only downloads the catalogue (`/data/catalog.json`, emitted at build time) when a feature needs the whole list — search, filtering/sorting and the wishlist. Product pages fetch live price and availability from `/api/product` (Shopify's JSON endpoints send no CORS headers, so this is proxied server-side). To move to the Shopify Storefront API, replace the readers in `lib/catalog/server.ts`.

### Commerce
| Step | How |
|---|---|
| Cart & wishlist | Client-side (localStorage, synced across tabs); cart prices refreshed from live data when the drawer, cart or checkout opens |
| Checkout / Buy now | Shopify **cart permalink** (`https://aathilife.com/cart/{variant}:{qty},…?note=…&discount=…`) creates a real cart and opens the store's hosted checkout — address, shipping, COD eligibility, GST and payment are handled there (PCI-compliant) |
| Account | Login / register / orders / profile / addresses / logout hand off to Shopify customer accounts on aathilife.com |
| Contact, support, newsletter | Post to the store's native Shopify forms (`form_type=contact` / `customer`), with client-side validation and a WhatsApp alternative |

**Optional deeper integration (needs credentials, not included):** to show orders/addresses inside this app, add a Shopify *Customer Account API* client (OAuth public client; server-side). For a headless cart, add a *Storefront API* public token as `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` and replace `checkoutUrl()` in `lib/commerce/shopify.ts` with `cartCreate`. Never put Admin API tokens in `NEXT_PUBLIC_*` variables.

### Environment variables (all optional)
| Variable | Default | Purpose |
|---|---|---|
| `SHOPIFY_STORE_URL` | `https://aathilife.com` | Source store for `npm run sync` and `/api/product` |
| `NEXT_PUBLIC_STORE_URL` | `https://aathilife.com` | Cart, checkout, account and form endpoints |
| `NEXT_PUBLIC_SITE_URL` | `https://aathilife.com` | Canonical URLs, sitemap, structured data |
| `PUBLIC_ORIGIN` | Vercel production URL | Absolute URLs for locally hosted Open Graph images |
| `ALLOW_INDEXING` | unset | Set to `true` to remove the `X-Robots-Tag: noindex` header |

> **Preview indexing:** canonicals point to `https://aathilife.com` and every response carries `X-Robots-Tag: noindex, follow`, so this deployment never competes with the live store. **Set `ALLOW_INDEXING=true` when aathilife.com is pointed at this deployment.**

## URLs & SEO
Shopify URL structure is preserved: `/collections/:handle`, `/products/:handle`, `/pages/*`, `/policies/*`, `/blogs/aathi-journal/:article`, `/cart`, `/checkout`, `/account/*`, `/search`, `/wishlist`. Nested `/collections/:c/products/:p`, short aliases (`/about`, `/faqs`, `/yoga`, `/blogs`, `/products`, `/shop`, `/login`, …) and other blog handles are redirected in `next.config.ts`.

Every route exports metadata (title, description, canonical, Open Graph, Twitter) and structured data where it applies: Organization, WebSite + SearchAction, Product + Offer, CollectionPage/ItemList, Blog/BlogPosting, FAQPage, ContactPage, BreadcrumbList. `sitemap.xml` and `robots.txt` are generated from the catalogue.

## Design system
Tokens live in `app/globals.css` (`@theme`): forest, paper, stone, wood, moss and antique gold, with dedicated **text** tones (`gold-ink`, `muted`, `ink-2`) that meet WCAG AA on paper and on forest. Cormorant Garamond (display) and DM Sans (text) via `next/font`, 16px body, 12px/600 labels. Breakpoints: `xs` 480, `sm` 640, `md` 768, `lg` 1024 (desktop layouts & pinned motion), `nav` 1240 (full navigation), `xl` 1280. `cn()` (tailwind-merge, taught the custom tokens) lets callers override component classes safely.

## Motion system
Declarative attributes (`data-reveal`, `data-stagger`, `data-reveal-text`, `data-reveal-image`, `data-parallax`) are wired by `useReveals` inside `<Reveal>` boundaries, so Server Components stay declarative. All GSAP work runs through `useGSAP` + `gsap.matchMedia()` and is reverted on unmount (no leaked or duplicated ScrollTriggers). Reveal targets are pre-hidden before first paint only when JS is available (`html.js`), content already on screen animates immediately, pins and horizontal scroll run on desktop only, touch screens get native snap scrollers, and `prefers-reduced-motion` removes motion entirely.

## Assets
Local, optimised WebP under `public/assets`: logo and favicons (the original emblem, never redrawn), editorial photography, homepage campaign banners, category, zodiac and journal images, customer testimonial screenshots and story photography. **Product photography** (≈1,400 images) is served from the store's own Shopify CDN at responsive widths through `lib/image-loader.ts` (Shopify negotiates WebP/AVIF), so it always matches the live catalogue and does not consume Vercel image-optimisation quota.

## Deployment
Vercel, framework **Next.js** (`vercel.json` → `npm run vercel-build`). `/api/product` is the only function; everything else is static.
