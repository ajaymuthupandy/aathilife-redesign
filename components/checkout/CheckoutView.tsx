'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { site } from '@/content/site';
import { cn } from '@/lib/cn';
import { Img } from '@/components/ui/Img';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Arrow, Button, buttonClass } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { EmptyState, Notice, Spinner } from '@/components/ui/primitives';
import { SummaryRow } from '@/components/cart/SummaryRow';

const CODE = /^[A-Za-z0-9_-]{3,40}$/;

const STEPS = ['Cart', 'Review', 'Address, shipping & payment'] as const;

/**
 * Checkout review. Address, shipping rates, COD eligibility, tax and payment
 * are handled by AathiLife's secure Shopify checkout on aathilife.com — the
 * cart (and any note or discount code) is transferred there as a real cart.
 */
export function CheckoutView() {
  const cart = useCart();
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  useLiveReprice(true);
  // coming back from Shopify via the back button restores this page from cache
  useEffect(() => {
    const reset = () => setLeaving(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  if (!cart.ready) return <Spinner label="Loading your order" />;
  if (!cart.lines.length)
    return (
      <EmptyState
        title="Nothing to check out yet"
        action={
          <Link href="/collections/all" className={buttonClass({ variant: 'solid' })}>
            Browse products <Arrow />
          </Link>
        }
      >
        Your cart is empty.
      </EmptyState>
    );

  const noCod = cart.lines.filter((l) => !l.cod);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim();
    if (c && !CODE.test(c)) {
      setCodeError('Discount codes use letters, numbers, - or _ (3–40 characters).');
      document.getElementById('discount')?.focus();
      return;
    }
    setCodeError(null);
    setLeaving(true);
    window.location.assign(checkoutUrl(cart.lines, { note: note.trim() || undefined, discount: c || undefined }));
  };

  const assure: [IconName, ReactNode][] = [
    ['shield', 'Payment is completed on AathiLife’s secure Shopify checkout (aathilife.com).'],
    ['truck', 'Processed in 1–3 business days · 3–7 business days within India.'],
    [
      'return',
      <>
        Returns requested within 7 days of delivery — <Link href="/pages/refund-policy">policy</Link>.
      </>,
    ],
    [
      'whatsapp',
      <>
        Questions? WhatsApp{' '}
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
          {site.whatsappLabel}
        </a>
      </>,
    ],
  ];

  return (
    <form onSubmit={submit} noValidate>
      <ol aria-label="Checkout steps" className="mb-10 flex flex-wrap gap-x-8 gap-y-2.5 text-sm font-medium text-muted">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === 1 ? 'step' : undefined} className={cn('flex items-center gap-2.5', i <= 1 && 'text-ink')}>
            <span className={cn('grid size-7 place-items-center rounded-full border text-xs font-semibold', i <= 1 ? 'border-forest bg-forest text-on-dark' : 'border-line-strong')}>
              {i === 0 ? <Icon name="check" width={14} /> : i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 items-start gap-[clamp(32px,5vw,80px)] lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="co-items">
            <h2 id="co-items" className="mb-2 text-h4 font-semibold">
              Order items
            </h2>
            <ul>
              {cart.lines.map((l) => (
                <li key={l.variantId} className="grid grid-cols-[72px_1fr_auto] items-center gap-4.5 border-b border-line py-3.5">
                  <span className="relative aspect-square rounded-sm bg-paper-2">
                    <span className="absolute inset-0 overflow-hidden rounded-sm">
                      <Img src={l.image} alt="" fill sizes="72px" />
                    </span>
                    <span className="absolute -top-2 -right-2 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-forest px-1 text-2xs font-semibold text-on-dark" aria-label={`Quantity ${l.quantity}`}>
                      {l.quantity}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col font-display text-[1.18rem] leading-tight font-semibold">
                    {l.title}
                    {l.variantTitle && <small className="font-sans text-sm font-normal text-muted">{l.variantTitle}</small>}
                    {!l.cod && <small className="font-sans text-xs font-medium text-danger">COD not available</small>}
                  </span>
                  <span className="font-semibold tabular-nums">{money(l.price * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <Link href="/cart" className="mt-3 inline-block text-xs font-semibold tracking-label uppercase underline underline-offset-4">
              Edit cart
            </Link>
          </section>

          <section aria-labelledby="co-extras" className="flex flex-col gap-4.5">
            <h2 id="co-extras" className="text-h4 font-semibold">
              Note & discount
            </h2>
            <Field label="Order note (optional)" htmlFor="order-note" hint={`${note.length}/500`}>
              <Textarea id="order-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Gift message, name for pooja, or delivery instructions" />
            </Field>
            <Field label="Discount code (optional)" htmlFor="discount" error={codeError} hint="Applied on the secure checkout page.">
              <Input
                id="discount"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (codeError) setCodeError(null);
                }}
                autoComplete="off"
                autoCapitalize="characters"
                aria-invalid={!!codeError || undefined}
                aria-describedby={codeError ? 'discount-error' : undefined}
                className="max-w-sm uppercase"
              />
            </Field>
          </section>
        </div>

        <aside aria-label="Order total" className="flex flex-col gap-3.5 rounded-panel bg-paper-2 p-7 lg:sticky lg:top-[calc(var(--spacing-header)+20px)]">
          <h2 className="mb-1.5 text-h4 font-semibold">Order total</h2>
          <SummaryRow label={`Items (${cart.count})`} value={money(cart.subtotal + cart.savings)} />
          {cart.savings > 0 && <SummaryRow label="You save" value={`− ${money(cart.savings)}`} tone="save" />}
          <SummaryRow label="Discount code" value={code.trim() ? 'Applied at payment' : '—'} tone="muted" />
          <SummaryRow label="Shipping" value="Calculated next" tone="muted" />
          <SummaryRow label="Estimated total" value={money(cart.subtotal)} tone="total" />
          <p className="text-sm text-ink-2">GST included in price.</p>
          {noCod.length > 0 && <Notice icon={<Icon name="info" />}>Cash on Delivery is not available for: {noCod.map((l) => l.title).join(', ')}.</Notice>}
          <Button type="submit" variant="solid" block disabled={leaving} aria-busy={leaving}>
            <Icon name="lock" width={16} /> {leaving ? 'Opening secure checkout…' : 'Continue to secure payment'}
          </Button>
          <ul className="mt-2 grid gap-3 text-sm text-ink-2 [&_a]:font-medium [&_a]:underline">
            {assure.map(([icon, text]) => (
              <li key={icon} className="flex items-start gap-2.5">
                <Icon name={icon} width={18} className="mt-0.5 flex-none text-moss" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </form>
  );
}
