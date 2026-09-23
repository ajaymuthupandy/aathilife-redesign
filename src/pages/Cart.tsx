import { Link } from 'react-router-dom';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import { useSeo } from '@/lib/seo';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { PageHero } from '@/components/ui';
import { CartLines } from '@/components/CartLines';
import { Icon } from '@/components/Icon';

export default function CartPage() {
  const cart = useCart();
  useLiveReprice(true);
  useSeo({ title: 'Your cart', path: '/cart', noindex: true });
  const noCod = cart.lines.filter((l) => !l.cod);

  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]} eyebrow="Shopping cart" title="Your cart" />
      <section className="container section--tight">
        {cart.lines.length === 0 ? (
          <div className="empty">
            <p className="h3">Your cart is empty</p>
            <p>Begin with our Karungali malas, Rudraksha or gemstones — energized after pooja.</p>
            <Link to="/collections/all" className="btn btn--solid">
              Start shopping <Icon name="arrow" width={16} className="arrow" />
            </Link>
          </div>
        ) : (
          <div className="cart-page">
            <div>
              <CartLines />
              <button type="button" className="link cart-page__clear" onClick={cart.clear}>
                Clear cart
              </button>
            </div>
            <aside className="summary" aria-label="Order summary">
              <h2 className="h4">Order summary</h2>
              <div className="cart__row">
                <span>Items ({cart.count})</span>
                <span>{money(cart.subtotal + cart.savings)}</span>
              </div>
              {cart.savings > 0 && (
                <div className="cart__row cart__save">
                  <span>Savings</span>
                  <span>− {money(cart.savings)}</span>
                </div>
              )}
              <div className="cart__row cart__subtotal">
                <span>Subtotal</span>
                <span>{money(cart.subtotal)}</span>
              </div>
              <p className="small muted">GST included in price. Shipping, discounts and COD eligibility are calculated at checkout.</p>
              {noCod.length > 0 && (
                <p className="notice">
                  <Icon name="info" />
                  <span>Cash on Delivery is not available for: {noCod.map((l) => l.title).join(', ')}.</span>
                </p>
              )}
              <Link to="/checkout" className="btn btn--solid btn--block">
                <Icon name="lock" width={16} /> Proceed to checkout
              </Link>
              <Link to="/collections/all" className="btn btn--block">
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
