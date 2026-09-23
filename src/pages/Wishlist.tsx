import { Link } from 'react-router-dom';
import { useWishlist } from '@/lib/store';
import { useCatalog } from '@/lib/catalog';
import { useSeo } from '@/lib/seo';
import { PageHero, Loading } from '@/components/ui';
import { ProductCard } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';

export default function WishlistPage() {
  const wish = useWishlist();
  const { catalog } = useCatalog();
  useSeo({ title: 'Wishlist', path: '/wishlist', noindex: true });
  const items = catalog ? wish.handles.map((h) => catalog.byHandle.get(h)).filter(Boolean) : [];
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} eyebrow="Saved for later" title="Your wishlist" lead="Saved on this device. Sign in to your account at checkout to keep your orders together." />
      <section className="container section--tight">
        {!catalog ? (
          <Loading />
        ) : items.length === 0 ? (
          <div className="empty">
            <p className="h3">No saved items yet</p>
            <p>Tap the heart on any product to keep it here.</p>
            <Link to="/collections/all" className="btn btn--solid">
              Browse products <Icon name="arrow" width={16} className="arrow" />
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {items.map((p) => (
              <ProductCard key={p!.handle} product={p!} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
