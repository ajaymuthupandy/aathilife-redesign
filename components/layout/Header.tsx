'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { primaryNav } from '@/content/navigation';
import { useCart, useUI, useWishlist } from '@/lib/store';
import { cn } from '@/lib/cn';
import type { NavCollection } from '@/lib/catalog/server';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/components/animations/gsap';
import { Icon } from '@/components/ui/Icon';
import { iconButtonClass } from '@/components/ui/Button';
import { Logo } from './Logo';
import { MegaMenu } from './MegaMenu';

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`) || (href === '/collections/all' && pathname.startsWith('/products/'));

const Count = ({ n }: { n: number }) =>
  n > 0 ? <span className="absolute top-1 right-0.5 h-[18px] min-w-[18px] rounded-full bg-gold-ink px-1 text-center text-[11px] leading-[18px] font-semibold text-white">{n}</span> : null;

/**
 * Sticky header. Transparent over the home hero and solid paper once scrolled
 * (ScrollTrigger); it tucks away on scroll-down and returns on scroll-up.
 */
export function Header({ collections }: { collections: Record<string, NavCollection> }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const overlay = pathname === '/';
  const ui = useUI();
  const cart = useCart();
  const wish = useWishlist();
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  // a click that lands right after hover opened the menu must not close it again
  const hoverOpenedAt = useRef(0);

  // close the mega menu whenever the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
  }

  useEffect(() => {
    const el = ref.current!;
    let hidden = false;
    // runs on every scroll frame: only touch React state when the value actually flips
    let past = window.scrollY > 40;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        if (y > 40 !== past) {
          past = y > 40;
          setScrolled(past);
        }
        const shouldHide = self.direction === 1 && y > 520 && !document.body.classList.contains('is-locked');
        if (shouldHide !== hidden) {
          hidden = shouldHide;
          const still = prefersReducedMotion();
          gsap.to(el, { yPercent: hidden ? -100 : 0, duration: still ? 0 : hidden ? 0.45 : 0.6, ease: hidden ? 'power2.in' : 'power3.out', overwrite: true });
          if (hidden) setMega(false);
        }
      },
    });
    const raf = requestAnimationFrame(() => setScrolled((past = window.scrollY > 40)));
    return () => {
      cancelAnimationFrame(raf);
      st.kill();
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [pathname]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    if (!mega) hoverOpenedAt.current = performance.now();
    setMega(true);
  };
  const toggleMega = () => setMega((v) => (v && performance.now() - hoverOpenedAt.current < 600 ? true : !v));
  const closeMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 180);
  };

  const solid = !overlay || scrolled || mega;

  return (
    <header
      ref={ref}
      onMouseLeave={closeMegaSoon}
      className={cn(
        'sticky top-0 z-50 h-header transition-[background-color,color,border-color] duration-500 ease-silk will-change-transform',
        solid ? 'border-b border-line bg-paper/92 text-ink lg:backdrop-blur-md lg:backdrop-saturate-120' : 'on-dark border-b border-transparent bg-transparent text-on-dark',
      )}
    >
      <div className="wrap relative flex h-full items-center justify-between gap-2 nav:justify-start nav:gap-7">
        <button
          type="button"
          className={iconButtonClass('-ml-2.5 nav:hidden on-dark:hover:bg-white/10')}
          aria-label="Open menu"
          aria-expanded={ui.panel === 'menu'}
          aria-controls="mobile-menu"
          onClick={() => ui.open('menu')}
        >
          <Icon name="menu" />
        </button>

        <Logo light={!solid} className="absolute left-1/2 -translate-x-1/2 nav:static nav:translate-x-0" />

        <nav aria-label="Primary" className="mx-auto hidden nav:block">
          <ul className="flex items-center gap-[clamp(14px,1.5vw,26px)]">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href);
              const link = (
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative inline-block py-2 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap',
                    "after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-silk after:content-['']",
                    'hover:after:origin-left hover:after:scale-x-100 aria-[current=page]:after:origin-left aria-[current=page]:after:scale-x-100',
                  )}
                >
                  {item.label}
                </Link>
              );
              if (item.label !== 'Categories')
                return (
                  <li key={item.label} className="flex items-center" onMouseEnter={item.label === 'Home' || item.label === 'Products' ? closeMegaSoon : undefined}>
                    {link}
                  </li>
                );
              return (
                <li key={item.label} className="flex items-center" onMouseEnter={openMega}>
                  {link}
                  <button
                    type="button"
                    className="ml-0.5 grid size-6 place-items-center rounded-full"
                    aria-expanded={mega}
                    aria-controls="mega-menu"
                    aria-label={`${mega ? 'Hide' : 'Show'} categories menu`}
                    onClick={toggleMega}
                  >
                    <Icon name="chevronDown" width={13} height={13} className={cn('transition-transform duration-400 ease-silk', mega && 'rotate-180')} />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="-mr-2.5 flex items-center gap-0.5">
          <button type="button" className={iconButtonClass('on-dark:hover:bg-white/10')} aria-label="Search products" onClick={() => ui.open('search')}>
            <Icon name="search" />
          </button>
          <Link href="/wishlist" className={iconButtonClass('hidden xs:inline-grid on-dark:hover:bg-white/10')} aria-label={`Wishlist, ${wish.handles.length} saved`}>
            <Icon name="heart" />
            <Count n={wish.handles.length} />
          </Link>
          <Link href="/account" className={iconButtonClass('hidden xs:inline-grid on-dark:hover:bg-white/10')} aria-label="Account">
            <Icon name="user" />
          </Link>
          <button type="button" className={iconButtonClass('on-dark:hover:bg-white/10')} aria-label={`Cart, ${cart.count} items`} onClick={() => ui.open('cart')}>
            <Icon name="bag" />
            <Count n={cart.count} />
          </button>
        </div>
      </div>
      <MegaMenu open={mega} collections={collections} onClose={() => setMega(false)} onEnter={openMega} onLeave={closeMegaSoon} />
    </header>
  );
}
