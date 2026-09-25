'use client';
import Link from 'next/link';
import type { CardProduct } from '@/lib/card-product';
import { useCart, useWishlist, type NewCartLine } from '@/lib/store';
import { checkoutUrl } from '@/lib/commerce/shopify';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';

export const cartLineFrom = (p: CardProduct): NewCartLine => ({
  variantId: p.vid,
  handle: p.handle,
  title: p.title,
  variantTitle: null,
  price: p.price,
  compareAt: p.compareAt,
  image: p.image,
  cod: p.cod,
});

export function WishButton({ handle, title }: { handle: string; title: string }) {
  const wish = useWishlist();
  const saved = wish.has(handle);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      onClick={() => wish.toggle(handle, title)}
      className="absolute top-2 right-2 z-3 grid size-10 place-items-center rounded-full bg-paper/90 text-ink backdrop-blur-sm transition-[scale,background-color] duration-300 ease-silk hover:scale-106 hover:bg-paper [&>svg]:size-[18px] aria-pressed:[&>svg]:fill-gold aria-pressed:[&>svg]:stroke-gold"
    >
      <Icon name="heart" />
    </button>
  );
}

const action =
  'grid min-h-10 place-items-center rounded-full text-2xs font-semibold uppercase tracking-[0.12em] transition-colors duration-300 ' +
  // touch screens: a single round icon button, always visible
  'no-hover:size-10 no-hover:min-h-0 no-hover:p-0 no-hover:text-[0px]';

/** Hover actions on desktop (add + buy now, or choose options); one icon button on touch screens. */
export function CardActions({ product: p }: { product: CardProduct }) {
  const cart = useCart();
  const simple = p.variants === 1;
  return (
    <div
      className={cn(
        'absolute inset-x-2.5 bottom-2.5 z-3 grid gap-1.5 opacity-0 transition-[opacity,translate] duration-450 ease-silk translate-y-3',
        'group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100',
        'no-hover:left-auto no-hover:translate-y-0 no-hover:grid-cols-1 no-hover:opacity-100',
        simple ? 'grid-cols-2' : 'grid-cols-1',
      )}
    >
      {simple ? (
        <>
          <button type="button" onClick={() => cart.add(cartLineFrom(p))} aria-label={`Add ${p.title} to cart`} className={cn(action, 'bg-forest text-on-dark hover:bg-forest-deep')}>
            <span className="no-hover:sr-only">Add to cart</span>
            <Icon name="bag" className="hidden size-[18px] no-hover:block" />
          </button>
          <a href={checkoutUrl([{ variantId: p.vid, quantity: 1 }])} aria-label={`Buy ${p.title} now`} className={cn(action, 'bg-paper/95 text-forest hover:bg-forest hover:text-on-dark no-hover:hidden')}>
            Buy now
          </a>
        </>
      ) : (
        <Link href={`/products/${p.handle}`} aria-label={`Choose options for ${p.title}`} className={cn(action, 'bg-forest text-on-dark hover:bg-forest-deep')}>
          <span className="no-hover:sr-only">Choose options</span>
          <Icon name="arrow" className="hidden size-[18px] no-hover:block" />
        </Link>
      )}
    </div>
  );
}
