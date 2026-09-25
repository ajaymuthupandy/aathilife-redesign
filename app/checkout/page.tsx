import { buildMetadata } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { PageHero } from '@/components/ui/primitives';
import { CheckoutView } from '@/components/checkout/CheckoutView';

export const metadata = buildMetadata({ title: 'Checkout', path: '/checkout', noindex: true });

export default function CheckoutPage() {
  return (
    <Reveal>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} eyebrow="Secure checkout" title="Review your order" />
      <section className="wrap py-section-tight">
        <CheckoutView />
      </section>
    </Reveal>
  );
}
