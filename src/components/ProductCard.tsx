import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/lib/types';
import { useCart, useWishlist } from '@/lib/store';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { discountPct } from '@/lib/format';
import { Img } from './Img';
import { Price } from './Price';
import { Icon } from './Icon';

const SIZES = '(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw';

export function cartLineFrom(p: ProductSummary) {
  return {
    variantId: p.vid,
    handle: p.handle,
    title: p.title,
    variantTitle: null,
    price: p.price,
    compareAt: p.compareAt,
    image: p.image?.src || null,
    cod: p.cod,
  };
}

function ProductCardBase({ product: p, priority, meta }: { product: ProductSummary; priority?: boolean; meta?: string }) {
  const cart = useCart();
  const wish = useWishlist();
  const saved = wish.has(p.handle);
  const simple = p.variants === 1;
  const off = discountPct(p.price, p.compareAt);
  const url = `/products/${p.handle}`;

  return (
    <article className="card">
      <div className="card__media">
        <Img src={p.image?.src} w={p.image?.w} h={p.image?.h} alt={p.image?.alt || p.title} sizes={SIZES} max={800} priority={priority} />
        {p.image2 && <Img className="card__alt" src={p.image2.src} alt="" aria-hidden="true" sizes={SIZES} max={800} />}
        <div className="card__badges">
          {!p.available ? <span className="badge badge--soldout">Sold out</span> : off >= 5 ? <span className="badge badge--sale">Sale</span> : null}
        </div>
        <button
          type="button"
          className="card__wish"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.title} from wishlist` : `Save ${p.title} to wishlist`}
          onClick={() => wish.toggle(p.handle, p.title)}
        >
          <Icon name="heart" />
        </button>
        {p.available && (
          <div className={`card__actions ${simple ? '' : 'card__actions--single'}`}>
            {simple ? (
              <>
                <button type="button" className="is-primary" onClick={() => cart.add(cartLineFrom(p))} aria-label={`Add ${p.title} to cart`}>
                  <span>Add to cart</span>
                  <Icon name="bag" className="touch-icon" />
                </button>
                <a className="is-secondary" href={checkoutUrl([{ variantId: p.vid, quantity: 1 }])} aria-label={`Buy ${p.title} now`}>
                  Buy now
                </a>
              </>
            ) : (
              <Link className="is-primary" to={url} aria-label={`Choose options for ${p.title}`}>
                <span>Choose options</span>
                <Icon name="arrow" className="touch-icon" />
              </Link>
            )}
          </div>
        )}
      </div>
      <div className="card__body">
        {meta && <span className="card__meta">{meta}</span>}
        <h3 className="card__title">
          <Link to={url}>{p.title}</Link>
        </h3>
        <Price price={p.price} compareAt={p.compareAt} from={p.maxPrice > p.price} />
        {p.available && !p.cod && <span className="card__cod">COD not available</span>}
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardBase);

export function ProductCardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__media skeleton" />
      <div className="skeleton skeleton-line" style={{ width: '80%' }} />
      <div className="skeleton skeleton-line" style={{ width: '40%' }} />
    </div>
  );
}
