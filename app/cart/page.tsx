import { buildMetadata } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { PageHero } from '@/components/ui/primitives';
import { CartView } from '@/components/cart/CartView';

export const metadata = buildMetadata({ title: 'Your cart', path: '/cart', noindex: true });

export default function CartPage() {
  return (
    <Reveal>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Cart' }]} eyebrow="Shopping cart" title="Your cart" />
      <section className="wrap py-section-tight">
        <CartView />
      </section>
    </Reveal>
  );
}
