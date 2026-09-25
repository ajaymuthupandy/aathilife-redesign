'use client';
import Link from 'next/link';
import { useCart, useUI } from '@/lib/store';
import { money } from '@/lib/format';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { Drawer } from '@/components/ui/Drawer';
import { Icon } from '@/components/ui/Icon';
import { Arrow, buttonClass, iconButtonClass } from '@/components/ui/Button';
import { CartLines } from './CartLines';
import { SummaryRow } from './SummaryRow';

export function CartDrawer() {
  const ui = useUI();
  const cart = useCart();
  const open = ui.panel === 'cart';
  useLiveReprice(open);

  const entered = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('[data-line-thumb]'), { x: 30, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
  };
  return (
    <Drawer open={open} onClose={ui.close} label="Shopping cart" side="right" onEntered={entered}>
      <div className="flex flex-none items-center justify-between border-b border-line px-5 py-3.5">
        <h2 className="text-h4 font-semibold">
          Your cart <span className="font-sans text-sm font-normal text-muted">({cart.count})</span>
        </h2>
        <button type="button" className={iconButtonClass()} aria-label="Close cart" onClick={ui.close} data-autofocus>
          <Icon name="close" />
        </button>
      </div>
      {cart.lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3.5 p-8">
          <p className="font-display text-h4 font-semibold">Your cart is empty</p>
          <p className="text-muted">Begin with our Karungali malas, Rudraksha or gemstones — energized after pooja.</p>
          <Link href="/collections/all" className={buttonClass({ variant: 'solid' })} onClick={ui.close}>
            Start shopping <Arrow />
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-2">
            <CartLines compact onNavigate={ui.close} />
          </div>
          <div className="flex flex-none flex-col gap-2.5 border-t border-line bg-paper px-5 pt-4.5 pb-5.5">
            {cart.savings > 0 && <SummaryRow label="You save" value={money(cart.savings)} tone="save" />}
            <SummaryRow label="Subtotal" value={money(cart.subtotal)} tone="total" />
            <p className="mb-1 text-sm text-muted">GST included in price. Shipping and COD eligibility are confirmed at checkout.</p>
            <Link href="/checkout" className={buttonClass({ variant: 'solid', block: true })} onClick={ui.close}>
              <Icon name="lock" width={16} /> Checkout
            </Link>
            <Link href="/cart" className={buttonClass({ block: true })} onClick={ui.close}>
              View cart
            </Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
