'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CollectionRef, LiveProduct, ProductDetail, ProductVariant } from '@/lib/types';
import { loadLive } from '@/lib/catalog/client';
import { useCart, useWishlist } from '@/lib/store';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { discountPct, money } from '@/lib/format';
import { absolute } from '@/lib/seo';
import { site, whatsappMessage } from '@/content/site';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion, useGSAP } from '@/components/animations/gsap';
import { Accordion } from '@/components/ui/Accordion';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Arrow, Button, buttonClass, iconButtonClass, TextLink } from '@/components/ui/Button';
import { Badge, chipClass, Eyebrow, PriceTag } from '@/components/ui/primitives';
import { QtyStepper } from '@/components/cart/QtyStepper';

interface Props {
  product: ProductDetail;
  parent: CollectionRef | null;
  categories: CollectionRef[];
  /** server-rendered description (Prose) */
  description: ReactNode;
}

const isDefault = (p: ProductDetail) => p.options.length === 1 && p.variants.length === 1 && /default title/i.test(p.variants[0].title);

/** Product gallery + purchase panel. Live price/stock replaces the build snapshot as soon as it arrives. */
export function ProductView({ product, parent, categories, description }: Props) {
  const cart = useCart();
  const wish = useWishlist();
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<LiveProduct | null>(null);

  useEffect(() => {
    let alive = true;
    loadLive(product.handle).then((l) => alive && setLive(l));
    return () => {
      alive = false;
    };
  }, [product.handle]);

  // merge live price/stock into variants
  const variants: ProductVariant[] = useMemo(
    () =>
      product.variants.map((v) => {
        const l = live?.variants.find((x) => x.id === v.id);
        return l ? { ...v, price: l.price, compareAt: l.compareAt, available: l.available } : v;
      }),
    [product, live],
  );
  const hasOptions = !isDefault(product);
  const initialVariant = product.variants.find((v) => v.available) || product.variants[0];
  const [selected, setSelected] = useState<string[]>(initialVariant.options);
  const variant = variants.find((v) => v.options.every((o, i) => o === selected[i])) || variants.find((v) => v.id === initialVariant.id)!;
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);

  // move the gallery to the variant's own image when it has one
  const [shownVariant, setShownVariant] = useState(variant.id);
  if (shownVariant !== variant.id) {
    setShownVariant(variant.id);
    const idx = variant.image ? product.images.findIndex((im) => im.src === variant.image) : -1;
    if (idx >= 0) setActive(idx);
  }

  const main = product.images[active] || product.images[0];
  const off = discountPct(variant.price, variant.compareAt);
  const saved = wish.has(product.handle);

  // Gallery settles in; purchase controls are never delayed.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-stage] img', { scale: 1.08, autoAlpha: 0, duration: 1.1, ease: 'power3.out' });
      gsap.from('[data-thumbs] li', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.05, delay: 0.2, ease: 'power2.out' });
      gsap.from('[data-title]', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out' });
    },
    { scope: ref },
  );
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

  const spec = (label: string, value: ReactNode) => (
    <div key={label} className="contents">
      <dt className="text-muted">{label}</dt>
      <dd className="m-0 text-ink">{value}</dd>
    </div>
  );

  const info = [
    { title: 'Description', content: description },
    {
      title: 'Specifications',
      content: (
        <dl className="grid grid-cols-[110px_1fr] gap-x-5 gap-y-2.5 text-sm md:grid-cols-[150px_1fr]">
          {variant.sku && spec('SKU', variant.sku)}
          {spec('Vendor', product.vendor)}
          {product.type && spec('Type', product.type)}
          {product.options.filter((o) => o.name !== 'Title').map((o) => spec(o.name, o.values.join(', ')))}
          {variant.grams > 0 && spec('Weight', variant.grams >= 1000 ? `${(variant.grams / 1000).toFixed(2)} kg` : `${variant.grams} g`)}
          {spec('Availability', variant.available ? 'In stock' : 'Out of stock')}
          {spec('Cash on Delivery', product.cod ? 'Available on eligible orders' : 'Not available for this item')}
          {categories.length > 0 &&
            spec(
              'Categories',
              <span className="flex flex-wrap gap-x-3 gap-y-1.5">
                {categories.map((c) => (
                  <Link key={c.handle} href={`/collections/${c.handle}`} className="underline decoration-sandalwood underline-offset-3 hover:decoration-forest">
                    {c.title}
                  </Link>
                ))}
              </span>,
            )}
        </dl>
      ),
    },
    {
      title: 'Shipping & delivery',
      content: (
        <div className="flex flex-col gap-3">
          <p>
            Orders are normally processed within 1–3 business days. After dispatch, the published estimates are 3–7 business days within India and 7–21 business days internationally. Charges and availability depend on the destination; any
            free-shipping offer applies only when its displayed conditions are met.
          </p>
          <p>{product.cod ? 'Cash on Delivery may be available for eligible Indian pincodes and qualifying orders — confirmed at checkout.' : 'Cash on Delivery is not available for this item.'}</p>
          <TextLink href="/policies/shipping-policy" className="self-start">
            Read the shipping policy <Icon name="arrow" width={14} />
          </TextLink>
        </div>
      ),
    },
    {
      title: 'Returns & cancellation',
      content: (
        <div className="flex flex-col gap-3">
          <p>Eligible return requests must be raised within 7 days of delivery. Conditions and exclusions apply, and damage claims require the evidence described in the policy. Contact support before sending anything back.</p>
          <TextLink href="/pages/refund-policy" className="self-start">
            Cancellation & return policy <Icon name="arrow" width={14} />
          </TextLink>
        </div>
      ),
    },
    {
      title: 'Customer reviews',
      content: (
        <div className="flex flex-col gap-3">
          <p>Product reviews are not yet connected on the AathiLife store, so none are shown here. Customer messages shared after delivery appear on our homepage.</p>
          <TextLink href="/#testimonials" className="self-start">
            Read customer messages <Icon name="arrow" width={14} />
          </TextLink>
        </div>
      ),
    },
  ];

  return (
    <div ref={ref}>
      <div className="mt-6 grid items-start gap-[clamp(32px,5vw,88px)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] grid-cols-1">
        {/* gallery */}
        <section aria-label="Product images" className="bleed flex flex-col gap-3.5 px-0! lg:sticky lg:top-[calc(var(--spacing-header)+16px)] lg:mx-0">
          <div ref={stage} data-stage className="relative aspect-4/5 overflow-hidden bg-paper-2 lg:rounded-panel">
            <Img key={main?.src} src={main?.src} alt={main?.alt || product.title} fill sizes="(max-width: 1023px) 100vw, 55vw" priority />
            {off >= 5 && variant.available && (
              <span className="absolute top-4 left-4">
                <Badge tone="sale">{off}% off</Badge>
              </span>
            )}
            {main && (
              <a className={iconButtonClass('absolute right-3.5 bottom-3.5 bg-paper/90 hover:bg-paper')} href={main.src} target="_blank" rel="noopener noreferrer" aria-label="View full-size image (opens in new tab)">
                <Icon name="plus" />
              </a>
            )}
          </div>
          {product.images.length > 1 && (
            <ul data-thumbs className="flex gap-2.5 overflow-x-auto px-gutter pb-1 lg:px-0" aria-label="Choose image">
              {product.images.map((im, i) => (
                <li key={im.src} className="flex-none">
                  <button
                    type="button"
                    aria-label={`Show image ${i + 1} of ${product.images.length}`}
                    aria-current={i === active}
                    onClick={() => show(i)}
                    className="relative h-[92px] w-[76px] overflow-hidden rounded-sm bg-paper-2 opacity-60 outline-1 outline-offset-2 outline-transparent transition-[opacity,outline-color] hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:outline-forest"
                  >
                    <Img src={im.src} alt="" fill sizes="76px" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* purchase panel */}
        <section aria-labelledby="pdp-title" className="flex min-w-0 flex-col gap-5.5">
          <Eyebrow>{parent ? parent.title : product.vendor}</Eyebrow>
          <h1 id="pdp-title" data-title className="text-[clamp(2rem,1.4rem+2vw,3.3rem)] leading-[1.04] font-medium tracking-[-0.02em]">
            {product.title}
          </h1>
          <div>
            <PriceTag price={variant.price} compareAt={variant.compareAt} className="text-[1.45rem]" />
            <p className="mt-1.5 text-sm text-muted">GST included in price. Shipping calculated at checkout.</p>
          </div>

          <ul className="flex flex-wrap gap-x-5.5 gap-y-2.5 border-y border-line py-4 text-sm font-medium">
            <li className={cn('inline-flex items-center gap-2', variant.available ? '[&>svg]:text-success' : 'text-danger')}>
              <Icon name={variant.available ? 'check' : 'info'} width={16} /> {variant.available ? 'In stock' : 'Sold out'}
            </li>
            <li className={cn('inline-flex items-center gap-2', product.cod ? '[&>svg]:text-success' : 'text-danger')}>
              <Icon name="truck" width={16} /> {product.cod ? 'COD available' : 'COD not available'}
            </li>
            <li className="inline-flex items-center gap-2 [&>svg]:text-gold-ink">
              <Icon name="leaf" width={16} /> Energized after pooja
            </li>
          </ul>

          {hasOptions &&
            product.options.map((opt, oi) => (
              <fieldset key={opt.name} className="m-0 border-0 p-0">
                <legend className="mb-3 text-sm text-muted">
                  {opt.name}: <strong className="font-semibold text-ink">{selected[oi]}</strong>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {opt.values.map((val) => {
                    const candidate = variants.find((v) => v.options.every((o, i) => (i === oi ? o === val : o === selected[i])));
                    const soldOut = candidate && !candidate.available;
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={selected[oi] === val}
                        onClick={() => setSelected((s) => s.map((x, i) => (i === oi ? val : x)))}
                        className={chipClass(cn('min-h-[42px] text-sm tracking-[0.02em] normal-case', soldOut && 'line-through opacity-60'))}
                      >
                        {val}
                        {soldOut && <span className="sr-only"> (sold out)</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

          <div className="flex items-center gap-2.5">
            <QtyStepper value={qty} onChange={setQty} />
            <Button variant="solid" className="flex-1" disabled={!variant.available} onClick={addToCart}>
              <Icon name="bag" width={16} /> {variant.available ? 'Add to cart' : 'Sold out'}
            </Button>
            <button
              type="button"
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={() => wish.toggle(product.handle, product.title)}
              className={iconButtonClass('size-12 border border-line-strong aria-pressed:[&>svg]:fill-gold aria-pressed:[&>svg]:stroke-gold')}
            >
              <Icon name="heart" />
            </button>
          </div>
          {variant.available && (
            <a className={buttonClass({ variant: 'gold', block: true })} href={buyNow}>
              Buy now <Arrow />
            </a>
          )}

          <div className="flex gap-3.5 rounded-card bg-paper-2 p-4.5 text-sm">
            <Icon name="whatsapp" width={22} className="flex-none text-success" />
            <div>
              <strong className="font-semibold">Need help choosing?</strong>
              <p className="mt-0.5 text-ink-2">
                WhatsApp support is available all day at{' '}
                <a
                  href={whatsappMessage(`Hello AathiLife, I have a question about "${product.title}" (${absolute(`/products/${product.handle}`)})`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline underline-offset-3"
                >
                  {site.whatsappLabel}
                </a>
                .
              </p>
            </div>
          </div>

          <Accordion items={info} defaultOpen={0} headingLevel={2} />
        </section>
      </div>

      {/* Mobile sticky purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3.5 border-t border-line bg-paper/96 px-gutter pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm">{product.title}</span>
          <span className="font-semibold tabular-nums">{money(variant.price)}</span>
        </div>
        <Button variant="solid" size="sm" disabled={!variant.available} onClick={addToCart}>
          {variant.available ? 'Add to cart' : 'Sold out'}
        </Button>
      </div>
    </div>
  );
}
