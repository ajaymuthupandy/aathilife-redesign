import { Link, useLocation, useParams } from 'react-router-dom';
import { loadPolicies, useAsync } from '@/lib/catalog';
import { useSeo } from '@/lib/seo';
import { clampText, plain } from '@/lib/format';
import { PageHero, Loading } from '@/components/ui';
import { Prose } from '@/components/Prose';
import NotFound from './NotFound';

const RELATED = [
  { label: 'Privacy Policy', to: '/pages/privacy-policy' },
  { label: 'Terms & Conditions', to: '/pages/terms-conditions' },
  { label: 'Cancellation & Return Policy', to: '/pages/refund-policy' },
  { label: 'Shipping Policy', to: '/policies/shipping-policy' },
  { label: 'Refund Policy', to: '/policies/refund-policy' },
  { label: 'Terms of Service', to: '/policies/terms-of-service' },
  { label: 'Privacy policy (Shopify)', to: '/policies/privacy-policy' },
  { label: 'Contact information', to: '/policies/contact-information' },
];

/** Store policies — /pages/* (footer policies) and /policies/* (Shopify legal pages), content synced from the live store. */
export default function PolicyPage() {
  const { handle = '' } = useParams();
  const { pathname } = useLocation();
  const isPage = pathname.startsWith('/pages/');
  const key = isPage ? `page:${handle}` : handle;
  const { data, loading } = useAsync(loadPolicies, []);
  const policy = data?.[key];
  useSeo(policy ? { title: policy.title, description: clampText(plain(policy.body)), path: pathname } : null);

  if (loading) return <Loading />;
  if (!policy) return <NotFound />;
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Policies' }, { label: policy.title }]} eyebrow="Aathi Life policies" title={policy.title} />
      <section className="container section--tight policy">
        <Prose html={policy.body} className="policy__body" />
        <nav className="policy__nav" aria-label="Other policies">
          <p className="eyebrow">Policies</p>
          <ul>
            {RELATED.map((r) => (
              <li key={r.to}>
                <Link to={r.to} aria-current={r.to === pathname ? 'page' : undefined}>
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </>
  );
}
