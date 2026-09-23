import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import type { CartLine } from '@/lib/types';
import { Img } from './Img';
import { Icon } from './Icon';

function Line({ line, compact, onNavigate }: { line: CartLine; compact?: boolean; onNavigate?: () => void }) {
  const cart = useCart();
  const total = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLLIElement>(null);

  const setQty = (q: number) => {
    cart.setQty(line.variantId, q);
    if (!prefersReducedMotion() && total.current) gsap.fromTo(total.current, { y: q > line.quantity ? -8 : 8, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
  };
  const remove = () => {
    if (prefersReducedMotion() || !row.current) return cart.remove(line.variantId);
    gsap.to(row.current, { autoAlpha: 0, x: 24, height: 0, paddingBlock: 0, marginBlock: 0, duration: 0.45, ease: 'power2.in', onComplete: () => cart.remove(line.variantId) });
  };

  return (
    <li className={`line ${compact ? 'line--compact' : ''}`} ref={row}>
      <Link to={`/products/${line.handle}`} className="line__thumb" onClick={onNavigate} tabIndex={-1} aria-hidden="true">
        <Img src={line.image} alt="" sizes="120px" max={360} />
      </Link>
      <div className="line__info">
        <Link to={`/products/${line.handle}`} className="line__title" onClick={onNavigate}>
          {line.title}
        </Link>
        {line.variantTitle && <span className="line__variant">{line.variantTitle}</span>}
        <span className="line__unit small muted">
          {money(line.price)}
          {line.compareAt && line.compareAt > line.price && <s className="price__was"> {money(line.compareAt)}</s>}
        </span>
        {!line.cod && <span className="line__note">COD not available for this item</span>}
        <div className="line__controls">
          <div className="qty qty--sm" role="group" aria-label={`Quantity for ${line.title}`}>
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(line.quantity - 1)}>
              <Icon name="minus" width={14} />
            </button>
            <output aria-live="polite">{line.quantity}</output>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(line.quantity + 1)}>
              <Icon name="plus" width={14} />
            </button>
          </div>
          <button type="button" className="line__remove" onClick={remove}>
            Remove
          </button>
        </div>
      </div>
      <span className="line__total" ref={total}>
        {money(line.price * line.quantity)}
      </span>
    </li>
  );
}

export function CartLines({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const cart = useCart();
  return (
    <ul className="lines">
      {cart.lines.map((l) => (
        <Line key={l.variantId} line={l} compact={compact} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}
