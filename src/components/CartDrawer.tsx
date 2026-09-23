import { Link } from 'react-router-dom';
import { useCart, useUI } from '@/lib/store';
import { money } from '@/lib/format';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { Drawer } from './Drawer';
import { Icon } from './Icon';
import { CartLines } from './CartLines';

export function CartDrawer() {
  const ui = useUI();
  const cart = useCart();
  const open = ui.panel === 'cart';
  useLiveReprice(open);

  const entered = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('.line__thumb'), { x: 30, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
  };
  return (
    <Drawer open={open} onClose={ui.close} label="Shopping cart" side="right" className="cart" onEntered={entered}>
      <div className="cart__head">
        <h2 className="h4">
          Your cart <span className="muted small">({cart.count})</span>
        </h2>
        <button type="button" className="icon-btn" aria-label="Close cart" onClick={ui.close} data-autofocus>
          <Icon name="close" />
        </button>
      </div>
      {cart.lines.length === 0 ? (
        <div className="cart__empty">
          <p className="h4">Your cart is empty</p>
          <p className="muted">Begin with our Karungali malas, Rudraksha or gemstones — energized after pooja.</p>
          <Link to="/collections/all" className="btn btn--solid" onClick={ui.close}>
            Start shopping <Icon name="arrow" width={16} className="arrow" />
          </Link>
        </div>
      ) : (
        <>
          <div className="cart__body">
            <CartLines compact onNavigate={ui.close} />
          </div>
          <div className="cart__foot">
            {cart.savings > 0 && (
              <div className="cart__row cart__save">
                <span>You save</span>
                <span>{money(cart.savings)}</span>
              </div>
            )}
            <div className="cart__row cart__subtotal">
              <span>Subtotal</span>
              <span>{money(cart.subtotal)}</span>
            </div>
            <p className="small muted">GST included in price. Shipping and COD eligibility are confirmed at checkout.</p>
            <Link to="/checkout" className="btn btn--solid btn--block" onClick={ui.close}>
              <Icon name="lock" width={16} /> Checkout
            </Link>
            <Link to="/cart" className="btn btn--block" onClick={ui.close}>
              View cart
            </Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
