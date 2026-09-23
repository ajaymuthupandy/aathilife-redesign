import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { primaryNav } from '@/data/navigation';
import { categoryGroups } from '@/data/taxonomy';
import { site } from '@/data/site';
import { useCatalog } from '@/lib/catalog';
import { collectionTitle } from '@/lib/assets';
import { useUI } from '@/lib/store';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { Drawer } from './Drawer';
import { Logo } from './Logo';
import { Icon } from './Icon';

/** Mobile navigation drawer — every primary destination plus the full category tree. */
export function MobileMenu() {
  const ui = useUI();
  const { catalog } = useCatalog();
  const [group, setGroup] = useState<string | null>(null);
  const close = ui.close;

  const stagger = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('[data-m-item]'), { autoAlpha: 0, x: -18, duration: 0.6, stagger: 0.035, ease: 'power3.out' });
  };

  return (
    <Drawer open={ui.panel === 'menu'} onClose={close} label="Menu" side="left" id="mobile-menu" className="mmenu" onEntered={stagger}>
      <div className="mmenu__head">
        <Logo onClick={close} />
        <button type="button" className="icon-btn" aria-label="Close menu" onClick={close} data-autofocus>
          <Icon name="close" />
        </button>
      </div>
      <div className="mmenu__body">
        <button type="button" className="mmenu__search" onClick={() => ui.open('search')} data-m-item>
          <Icon name="search" /> Search 1,000+ products
        </button>
        <nav aria-label="Mobile primary">
          <ul className="mmenu__list">
            {primaryNav.map((item) => (
              <li key={item.label} data-m-item>
                <NavLink to={item.to} end={item.to === '/'} onClick={close} className="mmenu__link">
                  {item.label}
                  <Icon name="arrow" />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mmenu__cats" data-m-item>
          <p className="eyebrow">Shop by category</p>
          {categoryGroups.map((g) => {
            const isOpen = group === g.key;
            return (
              <div key={g.key} className="mmenu__group">
                <button type="button" aria-expanded={isOpen} aria-controls={`mg-${g.key}`} onClick={() => setGroup(isOpen ? null : g.key)}>
                  {g.label}
                  <Icon name={isOpen ? 'minus' : 'plus'} />
                </button>
                <ul id={`mg-${g.key}`} hidden={!isOpen}>
                  {g.items
                    .filter((h) => !catalog || catalog.collectionByHandle.get(h)?.p.length)
                    .map((h) => (
                      <li key={h}>
                        <Link to={`/collections/${h}`} onClick={close}>
                          {collectionTitle(h, catalog)}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
        <ul className="mmenu__utility" data-m-item>
          <li>
            <Link to="/account" onClick={close}>
              <Icon name="user" /> Account
            </Link>
          </li>
          <li>
            <Link to="/account/orders" onClick={close}>
              <Icon name="box" /> My orders · Track order
            </Link>
          </li>
          <li>
            <Link to="/wishlist" onClick={close}>
              <Icon name="heart" /> Wishlist
            </Link>
          </li>
          <li>
            <button type="button" onClick={() => ui.open('cart')}>
              <Icon name="bag" /> Cart
            </button>
          </li>
        </ul>
        <div className="mmenu__contact" data-m-item>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn--solid btn--block">
            <Icon name="whatsapp" width={18} /> WhatsApp {site.whatsappLabel}
          </a>
          <p className="small muted">{site.supportLine}</p>
          <div className="mmenu__social">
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
