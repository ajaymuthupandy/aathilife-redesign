import { buildMetadata } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { PageHero } from '@/components/ui/primitives';
import { WishlistView } from '@/components/account/WishlistView';

export const metadata = buildMetadata({ title: 'Wishlist', path: '/wishlist', noindex: true });

export default function WishlistPage() {
  return (
    <Reveal>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]} eyebrow="Saved for later" title="Your wishlist" lead="Saved on this device. Sign in to your account at checkout to keep your orders together." />
      <section className="wrap py-section-tight">
        <WishlistView />
      </section>
    </Reveal>
  );
}
