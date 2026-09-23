import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadLive, loadProduct, useAsync, useCatalog, type LiveProduct } from '@/lib/catalog';
import { collectionTitle } from '@/lib/assets';
import { absolute, breadcrumbLd, useSeo } from '@/lib/seo';
import { clampText, discountPct, money, plain } from '@/lib/format';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { useCart, useWishlist } from '@/lib/store';
import { site, whatsappMessage } from '@/data/site';
import { home } from '@/data/content';
import type { ProductDetail, ProductSummary, Variant } from '@/lib/types';
import { useGsap } from '@/animations/hooks';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { Breadcrumbs, Loading } from '@/components/ui';
import { Img } from '@/components/Img';
import { Icon } from '@/components/Icon';
import { Accordion } from '@/components/Accordion';
import { Price } from '@/components/Price';
import { Prose } from '@/components/Prose';
import { ProductRail } from '@/sections/ProductRail';
import NotFound from './NotFound';

/** Merchandising lists that make poor "breadcrumb" or "related" parents. */
const GENERIC = new Set(['all', 'frontpage', 'featured-products', 'top-moving-products', 'gem-stone-products', 'others-gemstones', 'others', 'men', 'women', 'children', 'precious-stones', 'exotic-collection', 'dhristi']);

export default function ProductPage() {
  const { handle = '' } = useParams();
  const { catalog } = useCatalog();
  const { data: product, error, loading } = useAsync(() => loadProduct(handle), [handle]);
  const [live, setLive] = useState<LiveProduct | null>(null);

  useEffect(() => {
    setLive(null);
    let alive = true;
    loadLive(handle).then((l) => alive && setLive(l));
    return () => {
      alive = false;
    };
  }, [handle]);

  if (loading && !product) return <Loading label="Loading product" />;
  if (error || !product) return <NotFound />;
  return <ProductView key={handle} product={product} live={live} summary={catalog?.byHandle.get(handle) || null} />;
}

function ProductView({ product, live, summary }: { product: ProductDetail; live: LiveProduct | null; summary: ProductSummary | null }) {
  const { catalog } = useCatalog();
  const cart = useCart();
  const wish = useWishlist();
  const ref = useRef<HTMLDivElement>(null);

  // merge live price/stock into variants
  const variants: Variant[] = useMemo(
    () =>
      product.variants.map((v) => {
        const l = live?.variants.find((x) => x.id === v.id);
        return l ? { ...v, price: l.price, compareAt: l.compareAt, available: l.available } : v;
      }),
    [product, live],
  );
  const hasOptions = !(product.options.length === 1 && product.variants.length === 1 && /default title/i.test(product.variants[0].title));
  const firstAvailable = variants.find((v) => v.available) || variants[0];
  const [selected, setSelected] = useState<string[]>(firstAvailable.options);
  const variant = variants.find((v) => v.options.every((o, i) => o === selected[i])) || firstAvailable;
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);

  // move the gallery to the variant's image when it has one
  useEffect(() => {
    if (!variant.image) return;
    const idx = product.images.findIndex((im) => im.src === variant.image);
    if (idx >= 0) setActive(idx);
  }, [variant, product.images]);

  const main = product.images[active] || product.images[0];
  const off = discountPct(variant.price, variant.compareAt);
  const saved = wish.has(product.handle);

  // breadcrumb parent: the most specific real collection this product is in
  const parent = useMemo(() => {
    if (!catalog || !summary) return null;
    return (
      summary.collections
        .filter((h) => !GENERIC.has(h))
        .map((h) => catalog.collectionByHandle.get(h)!)
        .sort((a, b) => a.p.length - b.p.length)
        .find((c) => c.p.length >= 3) || null
    );
  }, [catalog, summary]);

  const related = useMemo(() => {
    if (!catalog || !summary) return null;
    const pool = new Map<string, number>();
    for (const h of summary.collections) {
      if (GENERIC.has(h)) continue;
      const c = catalog.collectionByHandle.get(h)!;
      const weight = 1 / Math.log2(c.p.length + 2);
      for (const i of c.p) {
        const p = catalog.products[i];
        if (p.handle !== product.handle && p.available) pool.set(p.handle, (pool.get(p.handle) || 0) + weight);
      }
    }
    return [...pool.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([h]) => catalog.byHandle.get(h)!);
  }, [catalog, summary, product.handle]);

  const description = clampText(plain(product.body) || `${product.title} from AathiLife — authentic spiritual products delivered after pooja.`);
  useSeo({
    title: product.title,
    description,
    path: `/products/${product.handle}`,
    image: product.images[0]?.src,
    type: 'product',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: plain(product.body).slice(0, 5000),
        image: product.images.slice(0, 6).map((i) => i.src),
        sku: variants[0].sku || String(variants[0].id),
        brand: { '@type': 'Brand', name: 'AathiLife' },
        url: absolute(`/products/${product.handle}`),
        offers: variants.map((v) => ({
          '@type': 'Offer',
          sku: v.sku || String(v.id),
          name: v.title === 'Default Title' ? product.title : `${product.title} – ${v.title}`,
          price: v.price.toFixed(2),
          priceCurrency: 'INR',
          availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          url: absolute(`/products/${product.handle}?variant=${v.id}`),
          seller: { '@type': 'Organization', name: 'AathiLife' },
        })),
      },
      breadcrumbLd([
        { name: 'Home', path: '/' },
        ...(parent ? [{ name: parent.title, path: `/collections/${parent.handle}` }] : [{ name: 'Products', path: '/collections/all' }]),
        { name: product.title, path: `/products/${product.handle}` },
      ]),
    ],
  });

  // Gallery settles in; purchase controls are never delayed.
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.pdp__stage img', { scale: 1.08, autoAlpha: 0, duration: 1.1, ease: 'power3.out' });
    gsap.from('.pdp__thumbs li', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.05, delay: 0.2, ease: 'power2.out' });
    gsap.from('.pdp__title', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out' });
  });
  const stage = useRef<HTMLDivElement>(null);
  const show = (i: number) => {
    if (i === active) return;
    setActive(i);
    if (!prefersReducedMotion() && stage.current) gsap.fromTo(stage.current, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
  };

  const line = {
    variantId: variant.id,
    handle: product.handle,
    title: product.title,
    variantTitle: hasOptions ? variant.title : null,
    price: variant.price,
    compareAt: variant.compareAt,
    image: (variant.image || product.images[0]?.src) ?? null,
    cod: product.cod,
  };
  const addToCart = () => cart.add(line, qty);
  const buyNow = checkoutUrl([{ variantId: variant.id, quantity: qty }]);

  const info = [
    {
      title: 'Description',
      content: product.body ? <Prose html={product.body} /> : <p>Details for this product are being updated. Please WhatsApp us for guidance.</p>,
    },
    {
      title: 'Specifications',
      content: (
        <dl className="specs">
          {variant.sku && (
            <>
              <dt>SKU</dt>
              <dd>{variant.sku}</dd>
            </>
          )}
          <dt>Vendor</dt>
          <dd>{product.vendor}</dd>
          {product.type && (
            <>
              <dt>Type</dt>
              <dd>{product.type}</dd>
            </>
          )}
          {product.options
            .filter((o) => o.name !== 'Title')
            .map((o) => (
              <div key={o.name} className="specs__row">
                <dt>{o.name}</dt>
                <dd>{o.values.join(', ')}</dd>
              </div>
            ))}
          {variant.grams > 0 && (
            <>
              <dt>Weight</dt>
              <dd>{variant.grams >= 1000 ? `${(variant.grams / 1000).toFixed(2)} kg` : `${variant.grams} g`}</dd>
            </>
          )}
          <dt>Availability</dt>
          <dd>{variant.available ? 'In stock' : 'Out of stock'}</dd>
          <dt>Cash on Delivery</dt>
          <dd>{product.cod ? 'Available on eligible orders' : 'Not available for this item'}</dd>
          {summary && summary.collections.length > 0 && (
            <>
              <dt>Categories</dt>
              <dd className="specs__cats">
                {summary.collections
                  .filter((h) => !['all', 'frontpage'].includes(h))
                  .map((h) => (
                    <Link key={h} to={`/collections/${h}`}>
                      {collectionTitle(h, catalog)}
                    </Link>
                  ))}
              </dd>
            </>
          )}
        </dl>
      ),
    },
    {
      title: 'Shipping & delivery',
      content: (
        <>
          <p>
            Orders are normally processed within 1–3 business days. After dispatch, the published estimates are 3–7 business days within India and 7–21 business days internationally. Charges and availability depend on the
            destination; any free-shipping offer applies only when its displayed conditions are met.
          </p>
          <p>{product.cod ? 'Cash on Delivery may be available for eligible Indian pincodes and qualifying orders — confirmed at checkout.' : 'Cash on Delivery is not available for this item.'}</p>
          <Link to="/policies/shipping-policy" className="link">
            Read the shipping policy <Icon name="arrow" width={14} />
          </Link>
        </>
      ),
    },
    {
      title: 'Returns & cancellation',
      content: (
        <>
          <p>Eligible return requests must be raised within 7 days of delivery. Conditions and exclusions apply, and damage claims require the evidence described in the policy. Contact support before sending anything back.</p>
          <Link to="/pages/refund-policy" className="link">
            Cancellation & return policy <Icon name="arrow" width={14} />
          </Link>
        </>
      ),
    },
    {
      title: 'Customer reviews',
      content: (
        <>
          <p>Product reviews are not yet connected on the AathiLife store, so none are shown here. Customer messages shared after delivery appear on our homepage.</p>
          <Link to="/#testimonials" className="link">
            Read customer messages <Icon name="arrow" width={14} />
          </Link>
        </>
      ),
    },
  ];

  return (
    <div ref={ref} className="pdp">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, parent ? { label: parent.title, to: `/collections/${parent.handle}` } : { label: 'Products', to: '/collections/all' }, { label: product.title }]} />
        <div className="pdp__grid">
          <section className="pdp__gallery" aria-label="Product images">
            <div className="pdp__stage" ref={stage}>
              <Img key={main?.src} src={main?.src} w={main?.w} h={main?.h} alt={main?.alt || product.title} sizes="(max-width: 900px) 100vw, 55vw" max={1600} priority />
              {off >= 5 && variant.available && <span className="badge badge--sale pdp__badge">{off}% off</span>}
              {main && (
                <a className="pdp__zoom icon-btn" href={main.src} target="_blank" rel="noopener noreferrer" aria-label="View full-size image (opens in new tab)">
                  <Icon name="plus" />
                </a>
              )}
            </div>
            {product.images.length > 1 && (
              <ul className="pdp__thumbs">
                {product.images.map((im, i) => (
                  <li key={im.src}>
                    <button type="button" aria-label={`Show image ${i + 1} of ${product.images.length}`} aria-current={i === active} onClick={() => show(i)}>
                      <Img src={im.src} alt="" sizes="96px" max={240} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="pdp__info" aria-labelledby="pdp-title">
            <p className="eyebrow">{parent ? parent.title : product.vendor}</p>
            <h1 id="pdp-title" className="pdp__title">
              {product.title}
            </h1>
            <div className="pdp__price">
              <Price price={variant.price} compareAt={variant.compareAt} />
              <p className="small muted">GST included in price. Shipping calculated at checkout.</p>
            </div>

            <ul className="pdp__flags">
              <li className={variant.available ? 'is-ok' : 'is-no'}>
                <Icon name={variant.available ? 'check' : 'info'} width={16} /> {variant.available ? 'In stock' : 'Sold out'}
              </li>
              <li className={product.cod ? 'is-ok' : 'is-no'}>
                <Icon name="truck" width={16} /> {product.cod ? 'COD available' : 'COD not available'}
              </li>
              <li>
                <Icon name="leaf" width={16} /> Energized after pooja
              </li>
            </ul>

            {hasOptions &&
              product.options.map((opt, oi) => (
                <fieldset key={opt.name} className="pdp__option">
                  <legend>
                    {opt.name}: <strong>{selected[oi]}</strong>
                  </legend>
                  <div className="chips">
                    {opt.values.map((val) => {
                      const candidate = variants.find((v) => v.options.every((o, i) => (i === oi ? o === val : o === selected[i])));
                      return (
                        <button
                          key={val}
                          type="button"
                          className={`chip ${candidate && !candidate.available ? 'is-unavailable' : ''}`}
                          aria-pressed={selected[oi] === val}
                          onClick={() => setSelected((s) => s.map((x, i) => (i === oi ? val : x)))}
                        >
                          {val}
                          {candidate && !candidate.available && <span className="sr-only"> (sold out)</span>}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

            <div className="pdp__buy">
              <div className="qty" role="group" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Icon name="minus" width={16} />
                </button>
                <output aria-live="polite">{qty}</output>
                <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))}>
                  <Icon name="plus" width={16} />
                </button>
              </div>
              <button type="button" className="btn btn--solid pdp__add" disabled={!variant.available} onClick={addToCart}>
                <Icon name="bag" width={16} /> {variant.available ? 'Add to cart' : 'Sold out'}
              </button>
              <button type="button" className="icon-btn pdp__wish" aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => wish.toggle(product.handle, product.title)}>
                <Icon name="heart" style={saved ? { fill: 'var(--gold)', stroke: 'var(--gold)' } : undefined} />
              </button>
            </div>
            {variant.available && (
              <a className="btn btn--gold btn--block" href={buyNow}>
                Buy now <Icon name="arrow" width={16} className="arrow" />
              </a>
            )}

            <div className="pdp__help">
              <Icon name="whatsapp" width={22} />
              <div>
                <strong>Need help choosing?</strong>
                <p>
                  WhatsApp support is available all day at{' '}
                  <a href={whatsappMessage(`Hello AathiLife, I have a question about "${product.title}" (${absolute(`/products/${product.handle}`)})`)} target="_blank" rel="noopener noreferrer">
                    {site.whatsappLabel}
                  </a>
                  .
                </p>
              </div>
            </div>

            <Accordion items={info} defaultOpen={0} headingLevel={2} />
          </section>
        </div>
      </div>

      <section className="section--tight pdp__trust">
        <div className="container">
          <p className="eyebrow eyebrow--line">Before you buy</p>
          <h2 className="h3">Guidance for a meaningful purchase</h2>
          <ul className="trust">
            {home.trust.map((t) => (
              <li key={t.n}>
                <span className="trust__n">{t.n}</span>
                <h3 className="trust__title">{t.title}</h3>
                <p>{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related && related.length > 0 && <ProductRail eyebrow="You may also like" title="Related products" to={parent ? `/collections/${parent.handle}` : undefined} products={related} />}

      {/* Mobile sticky purchase bar */}
      <div className="pdp__sticky" aria-hidden={!variant.available}>
        <div>
          <span className="pdp__sticky-title">{product.title}</span>
          <span className="pdp__sticky-price">{money(variant.price)}</span>
        </div>
        <button type="button" className="btn btn--solid btn--sm" disabled={!variant.available} onClick={addToCart} tabIndex={-1}>
          {variant.available ? 'Add to cart' : 'Sold out'}
        </button>
      </div>
    </div>
  );
}
