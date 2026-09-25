'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import type { CartLine } from '@/lib/types';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { QtyStepper } from './QtyStepper';

function Line({ line, compact, onNavigate }: { line: CartLine; compact?: boolean; onNavigate?: () => void }) {
  const cart = useCart();
  const total = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLLIElement>(null);
  const href = `/products/${line.handle}`;

  const setQty = (q: number) => {
    cart.setQty(line.variantId, q);
    if (q > 0 && !prefersReducedMotion() && total.current)
      gsap.fromTo(total.current, { y: q > line.quantity ? -8 : 8, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
  };
  const remove = () => {
    if (prefersReducedMotion() || !row.current) return cart.remove(line.variantId);
    gsap.to(row.current, { autoAlpha: 0, x: 24, height: 0, paddingBlock: 0, marginBlock: 0, duration: 0.45, ease: 'power2.in', onComplete: () => cart.remove(line.variantId) });
  };

  return (
    <li ref={row} className={cn('grid gap-4 overflow-hidden border-b border-line py-4.5 last:border-b-0', compact ? 'grid-cols-[76px_1fr_auto]' : 'grid-cols-[88px_1fr_auto] md:grid-cols-[120px_1fr_auto]')}>
      <Link href={href} onClick={onNavigate} tabIndex={-1} aria-hidden="true" data-line-thumb className="relative aspect-4/5 overflow-hidden rounded-sm bg-paper-2">
        <Img src={line.image} alt="" fill sizes="120px" />
      </Link>
      <div className="flex min-w-0 flex-col gap-1">
        <Link href={href} onClick={onNavigate} className="font-display text-[1.15rem] leading-tight font-semibold hover:underline">
          {line.title}
        </Link>
        {line.variantTitle && <span className="text-sm text-muted">{line.variantTitle}</span>}
        <span className="text-sm text-ink-2 tabular-nums">
          {money(line.price)}
          {line.compareAt && line.compareAt > line.price && <s className="ml-1.5 text-muted"> {money(line.compareAt)}</s>}
        </span>
        {!line.cod && <span className="text-xs font-medium text-danger">COD not available for this item</span>}
        <div className="mt-2 flex items-center gap-4">
          <QtyStepper value={line.quantity} onChange={setQty} min={0} size="sm" label={`Quantity for ${line.title}`} />
          <button type="button" onClick={remove} className="min-h-9 text-xs font-semibold uppercase tracking-[0.12em] text-muted underline underline-offset-3 hover:text-danger">
            Remove
          </button>
        </div>
      </div>
      <span ref={total} className="inline-block font-semibold tabular-nums">
        {money(line.price * line.quantity)}
      </span>
    </li>
  );
}

export function CartLines({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const cart = useCart();
  return (
    <ul>
      {cart.lines.map((l) => (
        <Line key={l.variantId} line={l} compact={compact} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}
