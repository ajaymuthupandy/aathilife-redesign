import Link from 'next/link';
import type { ProductSummary } from '@/lib/types';
import { discountPct } from '@/lib/format';
import { Img } from '@/components/ui/Img';
import { Badge, PriceTag, skeletonClass } from '@/components/ui/primitives';
import { toCardProduct } from '@/lib/card-product';
import { CardActions, WishButton } from './CardActions';

const SIZES = '(max-width: 767px) 50vw, (max-width: 1100px) 33vw, 25vw';

/**
 * Product card. Server-renderable: interactive parts (wishlist, add to cart,
 * buy now) are small client islands, so grids stay light.
 */
export function ProductCard({ product: p, priority, meta }: { product: ProductSummary; priority?: boolean; meta?: string }) {
  const off = discountPct(p.price, p.compareAt);
  const url = `/products/${p.handle}`;
  return (
    <article className="group/card relative flex min-w-0 flex-col">
      <div className="relative aspect-4/5 overflow-hidden rounded-card bg-paper-2">
        <Img
          src={p.image?.src}
          alt={p.image?.alt || p.title}
          fill
          sizes={SIZES}
          priority={priority}
          className="transition-[scale,opacity] duration-1100 ease-silk group-hover/card:scale-[1.045]"
        />
        {p.image2 && (
          <Img src={p.image2.src} alt="" fill sizes={SIZES} className="opacity-0 transition-[scale,opacity] duration-1100 ease-silk group-hover/card:scale-[1.045] group-hover/card:opacity-100" />
        )}
        <div className="absolute top-3 left-3 z-2 flex gap-1.5">
          {!p.available ? <Badge tone="soldout">Sold out</Badge> : off >= 5 ? <Badge tone="sale">Sale</Badge> : null}
        </div>
        <WishButton handle={p.handle} title={p.title} />
        {p.available && <CardActions product={toCardProduct(p)} />}
      </div>
      <div className="flex flex-col gap-1.5 pt-3.5">
        {meta && <span className="truncate text-2xs font-medium uppercase tracking-label text-muted">{meta}</span>}
        <h3 className="line-clamp-2 font-display text-[clamp(1.12rem,1rem+0.4vw,1.32rem)] leading-[1.22] font-semibold tracking-[-0.005em]">
          {/* stretched link: the whole card is clickable, action buttons sit above it */}
          <Link href={url} className="after:absolute after:inset-0 after:z-1 after:content-['']">
            {p.title}
          </Link>
        </h3>
        <PriceTag price={p.price} compareAt={p.compareAt} from={p.maxPrice > p.price} className="text-sm" />
        {p.available && !p.cod && <span className="text-2xs text-muted">COD not available</span>}
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      <div className={`aspect-4/5 ${skeletonClass}`} />
      <div className={`mt-3.5 h-3 w-4/5 ${skeletonClass}`} />
      <div className={`mt-3 h-3 w-2/5 ${skeletonClass}`} />
    </div>
  );
}

export const productGridClass = 'grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-[clamp(14px,1.6vw,24px)] md:gap-y-[clamp(28px,3vw,44px)] xl:grid-cols-4';
