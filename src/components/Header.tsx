import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { primaryNav } from '@/data/navigation';
import { site } from '@/data/site';
import { useCart, useUI, useWishlist } from '@/lib/store';
import { gsap, ScrollTrigger } from '@/animations/gsap';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { MegaMenu } from './MegaMenu';

/**
 * Sticky header. Transparent over the home hero, solid paper once scrolled
 * (ScrollTrigger), and it tucks away on scroll-down / returns on scroll-up.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const overlay = pathname === '/';
  const ui = useUI();
  const cart = useCart();
  const wish = useWishlist();
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<number>();

  useEffect(() => setMega(false), [pathname]);

  useEffect(() => {
    const el = ref.current!;
    let hidden = false;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        setScrolled(y > 40);
        const shouldHide = self.direction === 1 && y > 520 && !document.body.classList.contains('is-locked');
        if (shouldHide !== hidden) {
          hidden = shouldHide;
          gsap.to(el, { yPercent: hidden ? -100 : 0, duration: hidden ? 0.45 : 0.6, ease: hidden ? 'power2.in' : 'power3.out', overwrite: true });
          if (hidden) setMega(false);
        }
      },
    });
    return () => {
      st.kill();
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [pathname]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 180);
  };

  const solid = !overlay || scrolled || mega;

  return (
    <>
      <div className={`announce ${overlay ? 'announce--overlay' : ''}`}>
        <div className="container announce__inner">
          <p className="announce__msg">
            <Icon name="sparkle" /> {site.announcement}
          </p>
          <div className="announce__links">
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp support: {site.whatsappLabel}
            </a>
            <Link to="/account/orders">My orders</Link>
            <Link to="/account/orders">Track order</Link>
          </div>
        </div>
      </div>
      <header ref={ref} className={`header ${solid ? 'is-solid' : 'is-overlay'} ${scrolled ? 'is-scrolled' : ''}`} onMouseLeave={closeMegaSoon}>
        <div className="container header__inner">
          <button type="button" className="icon-btn header__menu" aria-label="Open menu" aria-expanded={ui.panel === 'menu'} aria-controls="mobile-menu" onClick={() => ui.open('menu')}>
            <Icon name="menu" />
          </button>
          <Logo className="header__logo" />
          <nav className="header__nav" aria-label="Primary">
            <ul>
              {primaryNav.map((item) =>
                item.label === 'Categories' ? (
                  <li key={item.label} onMouseEnter={openMega}>
                    <NavLink to={item.to} className="nav-link">
                      {item.label}
                    </NavLink>
                    <button
                      type="button"
                      className="nav-caret"
                      aria-expanded={mega}
                      aria-controls="mega-menu"
                      aria-label={`${mega ? 'Hide' : 'Show'} categories menu`}
                      onClick={() => setMega((v) => !v)}
                    >
                      <Icon name="chevronDown" />
                    </button>
                  </li>
                ) : (
                  <li key={item.label} onMouseEnter={item.label === 'Home' || item.label === 'Products' ? closeMegaSoon : undefined}>
                    <NavLink to={item.to} end={item.to === '/'} className="nav-link">
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className="header__icons">
            <button type="button" className="icon-btn" aria-label="Search products" onClick={() => ui.open('search')}>
              <Icon name="search" />
            </button>
            <Link to="/wishlist" className="icon-btn header__wish" aria-label={`Wishlist, ${wish.handles.length} saved`}>
              <Icon name="heart" />
              {wish.handles.length > 0 && <span className="badge-count">{wish.handles.length}</span>}
            </Link>
            <Link to="/account" className="icon-btn header__account" aria-label="Account">
              <Icon name="user" />
            </Link>
            <button type="button" className="icon-btn" aria-label={`Cart, ${cart.count} items`} onClick={() => ui.open('cart')}>
              <Icon name="bag" />
              {cart.count > 0 && <span className="badge-count">{cart.count}</span>}
            </button>
          </div>
        </div>
        <MegaMenu open={mega} onClose={() => setMega(false)} onEnter={openMega} onLeave={closeMegaSoon} />
      </header>
    </>
  );
}
