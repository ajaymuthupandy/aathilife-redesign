'use client';
import Link from 'next/link';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { Icon } from '@/components/ui/Icon';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { EmptyState, Notice, Spinner } from '@/components/ui/primitives';
import { CartLines } from './CartLines';
import { SummaryRow } from './SummaryRow';

export function CartView() {
  const cart = useCart();
  useLiveReprice(true);
  if (!cart.ready) return <Spinner label="Loading your cart" />;
  if (!cart.lines.length)
    return (
      <EmptyState
        title="Your cart is empty"
        action={
          <Link href="/collections/all" className={buttonClass({ variant: 'solid' })}>
            Start shopping <Arrow />
          </Link>
        }
      >
        Begin with our Karungali malas, Rudraksha or gemstones — energized after pooja.
      </EmptyState>
    );

  const noCod = cart.lines.filter((l) => !l.cod);
  return (
    <div className="grid grid-cols-1 items-start gap-[clamp(32px,5vw,80px)] lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <CartLines />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/collections/all" className="text-xs font-semibold tracking-label uppercase underline underline-offset-4">
            Continue shopping
          </Link>
          <button type="button" className="text-xs font-semibold tracking-label text-muted uppercase underline underline-offset-4 hover:text-danger" onClick={cart.clear}>
            Clear cart
          </button>
        </div>
      </div>
      <aside aria-label="Order summary" className="flex flex-col gap-3.5 rounded-panel bg-paper-2 p-7 lg:sticky lg:top-[calc(var(--spacing-header)+20px)]">
        <h2 className="mb-1.5 text-h4 font-semibold">Order summary</h2>
        <SummaryRow label={`Items (${cart.count})`} value={money(cart.subtotal + cart.savings)} />
        {cart.savings > 0 && <SummaryRow label="Savings" value={`− ${money(cart.savings)}`} tone="save" />}
        <SummaryRow label="Shipping" value="Calculated at checkout" tone="muted" />
        <SummaryRow label="Subtotal" value={money(cart.subtotal)} tone="total" />
        <p className="text-sm text-ink-2">GST included in price. Shipping, discounts and COD eligibility are calculated at checkout.</p>
        {noCod.length > 0 && <Notice icon={<Icon name="info" />}>Cash on Delivery is not available for: {noCod.map((l) => l.title).join(', ')}.</Notice>}
        <Link href="/checkout" className={buttonClass({ variant: 'solid', block: true })}>
          <Icon name="lock" width={16} /> Proceed to checkout
        </Link>
        <Link href="/collections/all" className={buttonClass({ block: true })}>
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
