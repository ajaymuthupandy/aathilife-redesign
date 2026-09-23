import { Link } from 'react-router-dom';
import { accountUrls } from '@/lib/commerce/shopify';
import { useSeo } from '@/lib/seo';
import { useWishlist, useCart } from '@/lib/store';
import { site } from '@/data/site';
import { PageHero } from '@/components/ui';
import { Icon, type IconName } from '@/components/Icon';

type View = 'dashboard' | 'login' | 'register' | 'orders' | 'profile' | 'addresses';

const TITLES: Record<View, string> = {
  dashboard: 'Your account',
  login: 'Sign in',
  register: 'Create your account',
  orders: 'Orders & tracking',
  profile: 'Profile',
  addresses: 'Addresses',
};

/**
 * Account journey. AathiLife uses Shopify customer accounts (secure,
 * passwordless email-code sign-in) on aathilife.com, so identity, orders and
 * addresses stay with the store. This page is the redesigned entry point and
 * hands each action to the matching secure account screen.
 */
export default function AccountPage({ view }: { view: View }) {
  const wish = useWishlist();
  const cart = useCart();
  useSeo({ title: TITLES[view], path: view === 'dashboard' ? '/account' : `/account/${view}`, noindex: true });

  const crumbs = [{ label: 'Home', to: '/' }, ...(view === 'dashboard' ? [{ label: 'Account' }] : [{ label: 'Account', to: '/account' }, { label: TITLES[view] }])];

  if (view === 'login' || view === 'register') {
    const isLogin = view === 'login';
    return (
      <>
        <PageHero crumbs={crumbs} eyebrow="Aathi Life account" title={TITLES[view]} />
        <section className="container section--tight auth">
          <div className="auth__card">
            <h2 className="h3">{isLogin ? 'Welcome back' : 'Join the Aathi Life family'}</h2>
            <p className="muted">
              {isLogin
                ? 'Sign in with your email address. We will send a one-time code — no password to remember.'
                : 'Creating an account is as simple as signing in: enter your email, confirm the one-time code, and your account is ready for orders, tracking and saved addresses.'}
            </p>
            <a href={isLogin ? accountUrls.login : accountUrls.register} className="btn btn--solid btn--block">
              <Icon name="lock" width={16} /> {isLogin ? 'Continue to secure sign in' : 'Create account securely'}
            </a>
            <p className="small muted">You will continue on aathilife.com, where AathiLife keeps your orders and addresses safe.</p>
            <hr className="divider" />
            <p className="small">
              {isLogin ? (
                <>
                  New to Aathi Life? <Link to="/account/register">Create an account</Link>
                </>
              ) : (
                <>
                  Already have an account? <Link to="/account/login">Sign in</Link>
                </>
              )}
            </p>
          </div>
          <ul className="auth__perks">
            {[
              ['box', 'Track orders', 'See order status and shipment tracking after dispatch.'],
              ['pin', 'Saved addresses', 'Faster checkout with your delivery addresses stored securely.'],
              ['whatsapp', 'Personal guidance', `WhatsApp support all day at ${site.whatsappLabel}.`],
            ].map(([icon, t, b]) => (
              <li key={t}>
                <Icon name={icon as IconName} width={22} />
                <strong>{t}</strong>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }

  const tiles: { icon: IconName; title: string; body: string; href?: string; to?: string; highlight?: boolean }[] = [
    { icon: 'box', title: 'Orders', body: 'Order history, status and tracking.', href: accountUrls.orders, highlight: view === 'orders' },
    { icon: 'user', title: 'Profile', body: 'Name, email and communication preferences.', href: accountUrls.profile, highlight: view === 'profile' },
    { icon: 'pin', title: 'Addresses', body: 'Manage delivery addresses for checkout.', href: accountUrls.addresses, highlight: view === 'addresses' },
    { icon: 'heart', title: 'Wishlist', body: `${wish.handles.length} saved on this device.`, to: '/wishlist' },
    { icon: 'bag', title: 'Cart', body: `${cart.count} item${cart.count === 1 ? '' : 's'} in your cart.`, to: '/cart' },
    { icon: 'logout', title: 'Log out', body: 'Sign out of your AathiLife account.', href: accountUrls.logout },
  ];

  return (
    <>
      <PageHero
        crumbs={crumbs}
        eyebrow="Aathi Life account"
        title={TITLES[view]}
        lead={
          view === 'orders'
            ? 'Sign in to view order history and tracking. You can also send your order number on WhatsApp for an update.'
            : 'Your orders, addresses and profile are kept in AathiLife’s secure customer account. Choose where you would like to go.'
        }
      >
        <div className="auth__actions">
          <a href={accountUrls.login} className="btn btn--solid">
            <Icon name="lock" width={16} /> Sign in
          </a>
          <Link to="/account/register" className="btn">
            Create account
          </Link>
        </div>
      </PageHero>
      <section className="container section--tight">
        <ul className="account-grid">
          {tiles.map((t) => {
            const inner = (
              <>
                <Icon name={t.icon} width={26} />
                <span className="account-tile__title">{t.title}</span>
                <span className="account-tile__body">{t.body}</span>
                <span className="link">
                  {t.href ? 'Open securely' : 'View'} <Icon name={t.href ? 'external' : 'arrow'} width={14} />
                </span>
              </>
            );
            return (
              <li key={t.title}>
                {t.href ? (
                  <a href={t.href} className={`account-tile ${t.highlight ? 'is-highlight' : ''}`}>
                    {inner}
                  </a>
                ) : (
                  <Link to={t.to!} className="account-tile">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <p className="notice" style={{ marginTop: 32 }}>
          <Icon name="whatsapp" />
          <span>
            Need an order update without signing in? Send your order number on{' '}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.whatsappLabel}
            </a>{' '}
            or email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </span>
        </p>
      </section>
    </>
  );
}
