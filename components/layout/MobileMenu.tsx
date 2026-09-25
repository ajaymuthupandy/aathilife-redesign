'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { primaryNav } from '@/content/navigation';
import { categoryGroups } from '@/content/taxonomy';
import { site } from '@/content/site';
import type { NavCollection } from '@/lib/catalog/server';
import { useUI } from '@/lib/store';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { Drawer } from '@/components/ui/Drawer';
import { Icon, type IconName } from '@/components/ui/Icon';
import { buttonClass, iconButtonClass } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/primitives';
import { Logo } from './Logo';

const utility: { href?: string; label: string; icon: IconName }[] = [
  { href: '/account', label: 'Account', icon: 'user' },
  { href: '/account/orders', label: 'My orders · Track order', icon: 'box' },
  { href: '/wishlist', label: 'Wishlist', icon: 'heart' },
  { label: 'Cart', icon: 'bag' },
];

/** Mobile navigation drawer — every primary destination plus the full category tree. */
export function MobileMenu({ collections }: { collections: Record<string, NavCollection> }) {
  const ui = useUI();
  const pathname = usePathname();
  const [group, setGroup] = useState<string | null>(null);
  const close = ui.close;

  const stagger = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('[data-m-item]'), { autoAlpha: 0, x: -18, duration: 0.6, stagger: 0.035, ease: 'power3.out' });
  };

  return (
    <Drawer open={ui.panel === 'menu'} onClose={close} label="Menu" side="left" id="mobile-menu" onEntered={stagger}>
      <div className="flex flex-none items-center justify-between border-b border-line px-5 py-3.5">
        <Logo onClick={close} />
        <button type="button" className={iconButtonClass()} aria-label="Close menu" onClick={close} data-autofocus>
          <Icon name="close" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-7 overflow-y-auto overscroll-contain px-6 pt-4.5 pb-10">
        <button
          type="button"
          onClick={() => ui.open('search')}
          data-m-item
          className="flex min-h-[50px] w-full items-center gap-3 rounded-full border border-line-strong px-4.5 text-sm text-ink-2 [&>svg]:size-[18px]"
        >
          <Icon name="search" /> Search 1,000+ products
        </button>

        <nav aria-label="Mobile primary">
          <ul>
            {primaryNav.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.label} data-m-item>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? 'page' : undefined}
                    className="flex items-center justify-between border-b border-line py-3 font-display text-[1.85rem] leading-[1.1] font-medium aria-[current=page]:text-forest aria-[current=page]:italic"
                  >
                    {item.label}
                    <Icon name="arrow" width={18} className="text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div data-m-item>
          <Eyebrow className="mb-2">Shop by category</Eyebrow>
          {categoryGroups.map((g) => {
            const isOpen = group === g.key;
            const items = g.items.filter((h) => collections[h]);
            if (!items.length) return null;
            return (
              <div key={g.key}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mg-${g.key}`}
                  onClick={() => setGroup(isOpen ? null : g.key)}
                  className="flex min-h-12 w-full items-center justify-between border-b border-line text-base font-semibold"
                >
                  {g.label}
                  <Icon name={isOpen ? 'minus' : 'plus'} width={16} />
                </button>
                <ul id={`mg-${g.key}`} hidden={!isOpen} className="grid grid-cols-2 gap-x-3 gap-y-0.5 pt-2 pb-3 pl-3.5">
                  {items.map((h) => (
                    <li key={h}>
                      <Link href={`/collections/${h}`} onClick={close} className="block py-2 text-sm text-ink-2">
                        {collections[h].title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <ul className="grid grid-cols-2 gap-2.5" data-m-item>
          {utility.map((u) => {
            const cls = 'flex min-h-12 w-full items-center gap-2.5 rounded-card bg-paper-2 px-3.5 text-left text-sm font-medium [&>svg]:size-[18px] [&>svg]:flex-none';
            return (
              <li key={u.label}>
                {u.href ? (
                  <Link href={u.href} onClick={close} className={cls}>
                    <Icon name={u.icon} /> {u.label}
                  </Link>
                ) : (
                  <button type="button" onClick={() => ui.open('cart')} className={cls}>
                    <Icon name={u.icon} /> {u.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-3" data-m-item>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: 'solid', block: true })}>
            <Icon name="whatsapp" width={18} /> WhatsApp {site.whatsappLabel}
          </a>
          <p className="text-sm text-muted">{site.supportLine}</p>
          <div className="flex gap-4.5 text-sm underline underline-offset-3">
            {site.social.slice(0, 3).map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
