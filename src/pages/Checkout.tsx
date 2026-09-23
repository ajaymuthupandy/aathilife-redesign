import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/lib/store';
import { money } from '@/lib/format';
import { useSeo } from '@/lib/seo';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { useLiveReprice } from '@/lib/useLiveReprice';
import { site } from '@/data/site';
import { PageHero } from '@/components/ui';
import { Img } from '@/components/Img';
import { Icon } from '@/components/Icon';

/**
 * Checkout review. Payment, address, shipping rates, COD eligibility and tax
 * are handled by the store's secure Shopify checkout on aathilife.com — the
 * cart is transferred there as a real cart via a cart permalink.
 */
export default function CheckoutPage() {
  const cart = useCart();
  const [note, setNote] = useState('');
  useLiveReprice(true);
  useSeo({ title: 'Checkout', path: '/checkout', noindex: true });

  if (!cart.lines.length)
    return (
      <>
        <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Checkout' }]} eyebrow="Checkout" title="Nothing to check out yet" />
        <div className="container empty">
          <p>Your cart is empty.</p>
          <Link to="/collections/all" className="btn btn--solid">
            Browse products <Icon name="arrow" width={16} className="arrow" />
          </Link>
        </div>
      </>
    );

  const url = checkoutUrl(cart.lines, note.trim() || undefined);

  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} eyebrow="Secure checkout" title="Review your order" />
      <section className="container section--tight checkout">
        <ol className="checkout__steps" aria-label="Checkout steps">
          <li className="is-done">
            <span>1</span> Cart
          </li>
          <li className="is-current" aria-current="step">
            <span>2</span> Review
          </li>
          <li>
            <span>3</span> Address, shipping & payment
          </li>
        </ol>
        <div className="checkout__grid">
          <div>
            <ul className="checkout__items">
              {cart.lines.map((l) => (
                <li key={l.variantId}>
                  <span className="checkout__thumb">
                    <Img src={l.image} alt="" sizes="72px" max={240} />
                    <span className="checkout__qty">{l.quantity}</span>
                  </span>
                  <span className="checkout__name">
                    {l.title}
                    {l.variantTitle && <small>{l.variantTitle}</small>}
                    {!l.cod && <small className="line__note">COD not available</small>}
                  </span>
                  <span>{money(l.price * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="field checkout__note">
              <label htmlFor="order-note">Order note (optional)</label>
              <textarea id="order-note" className="textarea" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Gift message, name for pooja, or delivery instructions" />
            </div>
          </div>
          <aside className="summary" aria-label="Order total">
            <div className="cart__row">
              <span>Subtotal</span>
              <span>{money(cart.subtotal)}</span>
            </div>
            {cart.savings > 0 && (
              <div className="cart__row cart__save">
                <span>You save</span>
                <span>{money(cart.savings)}</span>
              </div>
            )}
            <div className="cart__row">
              <span>Shipping</span>
              <span className="muted">Calculated next</span>
            </div>
            <div className="cart__row cart__subtotal">
              <span>Estimated total</span>
              <span>{money(cart.subtotal)}</span>
            </div>
            <a href={url} className="btn btn--solid btn--block">
              <Icon name="lock" width={16} /> Continue to secure payment
            </a>
            <ul className="checkout__assure">
              <li>
                <Icon name="shield" width={18} /> Payment is completed on AathiLife’s secure Shopify checkout (aathilife.com).
              </li>
              <li>
                <Icon name="truck" width={18} /> Processed in 1–3 business days · 3–7 business days within India.
              </li>
              <li>
                <Icon name="return" width={18} /> Returns requested within 7 days of delivery —{' '}
                <Link to="/pages/refund-policy">policy</Link>.
              </li>
              <li>
                <Icon name="whatsapp" width={18} /> Questions? WhatsApp{' '}
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                  {site.whatsappLabel}
                </a>
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
