import Link from 'next/link';
import { accountUrls } from '@/lib/commerce/shopify';
import { site } from '@/content/site';
import type { Crumb } from '@/lib/types';
import { Reveal } from '@/components/animations/Reveal';
import { Icon, type IconName } from '@/components/ui/Icon';
import { buttonClass } from '@/components/ui/Button';
import { Divider, Notice, PageHero } from '@/components/ui/primitives';
import { AccountTiles, type AccountSection } from './AccountView';

export type AccountRoute = AccountSection | 'login' | 'register';

export const ACCOUNT_TITLES: Record<AccountRoute, string> = {
  dashboard: 'Your account',
  login: 'Sign in',
  register: 'Create your account',
  orders: 'Orders & tracking',
  profile: 'Profile',
  addresses: 'Addresses',
};

const perks: [IconName, string, string][] = [
  ['box', 'Track orders', 'See order status and shipment tracking after dispatch.'],
  ['pin', 'Saved addresses', 'Faster checkout with your delivery addresses stored securely.'],
  ['whatsapp', 'Personal guidance', `WhatsApp support all day at ${site.whatsappLabel}.`],
];

/**
 * Account journey. AathiLife uses Shopify customer accounts (secure,
 * passwordless email-code sign-in) on aathilife.com, so identity, orders and
 * addresses stay with the store. These pages are the redesigned entry point
 * and hand each action to the matching secure account screen.
 */
export function AccountPage({ view }: { view: AccountRoute }) {
  const crumbs: Crumb[] = [{ label: 'Home', href: '/' }, ...(view === 'dashboard' ? [{ label: 'Account' }] : [{ label: 'Account', href: '/account' }, { label: ACCOUNT_TITLES[view] }])];

  if (view === 'login' || view === 'register') {
    const isLogin = view === 'login';
    return (
      <Reveal>
        <PageHero crumbs={crumbs} eyebrow="Aathi Life account" title={ACCOUNT_TITLES[view]} />
        <section className="wrap grid items-start gap-[clamp(40px,6vw,100px)] py-section-tight lg:grid-cols-[minmax(0,520px)_1fr] grid-cols-1">
          <div className="flex flex-col gap-4.5 rounded-panel bg-paper-2 p-[clamp(28px,4vw,48px)]" data-reveal>
            <h2 className="text-h3">{isLogin ? 'Welcome back' : 'Join the Aathi Life family'}</h2>
            <p className="text-ink-2">
              {isLogin
                ? 'Sign in with your email address. We will send a one-time code — no password to remember.'
                : 'Creating an account is as simple as signing in: enter your email, confirm the one-time code, and your account is ready for orders, tracking and saved addresses.'}
            </p>
            <a href={isLogin ? accountUrls.login : accountUrls.register} className={buttonClass({ variant: 'solid', block: true })}>
              <Icon name="lock" width={16} /> {isLogin ? 'Continue to secure sign in' : 'Create account securely'}
            </a>
            <p className="text-sm text-muted">You will continue on aathilife.com, where AathiLife keeps your orders and addresses safe.</p>
            <Divider />
            <p className="text-sm [&_a]:font-semibold [&_a]:underline">
              {isLogin ? (
                <>
                  New to Aathi Life? <Link href="/account/register">Create an account</Link>
                </>
              ) : (
                <>
                  Already have an account? <Link href="/account/login">Sign in</Link>
                </>
              )}
            </p>
          </div>
          <ul className="grid gap-7" data-stagger>
            {perks.map(([icon, t, b]) => (
              <li key={t} className="grid grid-cols-[40px_1fr] gap-x-4 gap-y-1">
                <Icon name={icon} width={22} className="row-span-2 text-gold-ink" />
                <strong className="font-display text-[1.45rem] font-semibold">{t}</strong>
                <span className="text-sm text-ink-2">{b}</span>
              </li>
            ))}
          </ul>
        </section>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <PageHero
        crumbs={crumbs}
        eyebrow="Aathi Life account"
        title={ACCOUNT_TITLES[view]}
        lead={
          view === 'orders'
            ? 'Sign in to view order history and tracking. You can also send your order number on WhatsApp for an update.'
            : 'Your orders, addresses and profile are kept in AathiLife’s secure customer account. Choose where you would like to go.'
        }
      >
        <div className="flex flex-wrap gap-2.5">
          <a href={accountUrls.login} className={buttonClass({ variant: 'solid' })}>
            <Icon name="lock" width={16} /> Sign in
          </a>
          <Link href="/account/register" className={buttonClass()}>
            Create account
          </Link>
        </div>
      </PageHero>
      <section className="wrap py-section-tight">
        <AccountTiles view={view} />
        <Notice icon={<Icon name="whatsapp" />} className="mt-8">
          Need an order update without signing in? Send your order number on{' '}
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp {site.whatsappLabel}
          </a>{' '}
          or email <a href={`mailto:${site.email}`}>{site.email}</a>.
        </Notice>
      </section>
    </Reveal>
  );
}
