'use client';
import Link from 'next/link';
import { accountUrls } from '@/lib/commerce/shopify';
import { useCart, useWishlist } from '@/lib/store';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '@/components/ui/Icon';
import { textLinkClass } from '@/components/ui/Button';

export type AccountSection = 'dashboard' | 'orders' | 'profile' | 'addresses';

/** Account tiles — orders, profile and addresses open the store's secure Shopify customer account. */
export function AccountTiles({ view }: { view: AccountSection }) {
  const wish = useWishlist();
  const cart = useCart();
  const tiles: { icon: IconName; title: string; body: string; href?: string; to?: string; highlight?: boolean }[] = [
    { icon: 'box', title: 'Orders', body: 'Order history, status and tracking.', href: accountUrls.orders, highlight: view === 'orders' },
    { icon: 'user', title: 'Profile', body: 'Name, email and communication preferences.', href: accountUrls.profile, highlight: view === 'profile' },
    { icon: 'pin', title: 'Addresses', body: 'Manage delivery addresses for checkout.', href: accountUrls.addresses, highlight: view === 'addresses' },
    { icon: 'heart', title: 'Wishlist', body: wish.ready ? `${wish.handles.length} saved on this device.` : 'Saved on this device.', to: '/wishlist' },
    { icon: 'bag', title: 'Cart', body: cart.ready ? `${cart.count} item${cart.count === 1 ? '' : 's'} in your cart.` : 'Your cart on this device.', to: '/cart' },
    { icon: 'logout', title: 'Log out', body: 'Sign out of your AathiLife account.', href: accountUrls.logout },
  ];
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-stagger>
      {tiles.map((t) => {
        const cls = cn(
          'flex h-full flex-col gap-2 rounded-panel border p-7 transition-colors duration-300 hover:border-forest hover:bg-paper-2',
          t.highlight ? 'border-forest bg-paper-2' : 'border-line-strong',
        );
        const inner = (
          <>
            <Icon name={t.icon} width={26} className="mb-3 text-gold-ink" />
            <span className="font-display text-[1.65rem] font-semibold">{t.title}</span>
            <span className="flex-1 text-sm text-ink-2">{t.body}</span>
            <span className={textLinkClass('mt-2.5 self-start')}>
              {t.href ? 'Open securely' : 'View'} <Icon name={t.href ? 'external' : 'arrow'} width={14} />
            </span>
          </>
        );
        return (
          <li key={t.title}>
            {t.href ? (
              <a href={t.href} className={cls} aria-current={t.highlight ? 'page' : undefined}>
                {inner}
              </a>
            ) : (
              <Link href={t.to!} className={cls}>
                {inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
