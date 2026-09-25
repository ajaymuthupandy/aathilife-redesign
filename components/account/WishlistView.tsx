'use client';
import Link from 'next/link';
import { useWishlist } from '@/lib/store';
import { useCatalog } from '@/lib/catalog/client';
import type { ProductSummary } from '@/lib/types';
import { ProductCard, productGridClass } from '@/components/product/ProductCard';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { EmptyState, Spinner } from '@/components/ui/primitives';

export function WishlistView() {
  const wish = useWishlist();
  const { catalog, error } = useCatalog(wish.handles.length > 0);
  if (!wish.ready || (wish.handles.length && !catalog && !error)) return <Spinner label="Loading your wishlist" />;
  const items = catalog ? wish.handles.map((h) => catalog.byHandle.get(h)).filter((p): p is ProductSummary => !!p) : [];
  if (!items.length)
    return (
      <EmptyState
        title="No saved items yet"
        action={
          <Link href="/collections/all" className={buttonClass({ variant: 'solid' })}>
            Browse products <Arrow />
          </Link>
        }
      >
        Tap the heart on any product to keep it here.
      </EmptyState>
    );
  return (
    <div className={productGridClass}>
      {items.map((p) => (
        <ProductCard key={p.handle} product={p} />
      ))}
    </div>
  );
}
