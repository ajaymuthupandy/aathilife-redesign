import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUI } from '@/lib/store';
import { searchCatalog, useCatalog } from '@/lib/catalog';
import { collectionTitle } from '@/lib/assets';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { Drawer } from './Drawer';
import { Icon } from './Icon';
import { Img } from './Img';
import { Price } from './Price';

export const POPULAR_SEARCHES = ['Karungali mala', 'Rudraksha', 'Spatika', 'Pyrite', 'Green Jade', 'Panchaloha', 'Silver 925', 'Zodiac bracelet', 'Tulasi', 'Yoga mat'];

/** Full-width search panel: instant results across titles, categories, tags and product types. */
export function SearchOverlay() {
  const ui = useUI();
  const navigate = useNavigate();
  const { catalog } = useCatalog();
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const res = useMemo(() => (catalog ? searchCatalog(catalog, dq) : null), [catalog, dq]);

  const close = () => {
    ui.close();
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    close();
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  const entered = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('[data-s-item]'), { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
  };

  return (
    <Drawer open={ui.panel === 'search'} onClose={close} label="Search" side="top" className="search" onEntered={entered}>
      <div className="container search__inner">
        <form className="search__form" role="search" onSubmit={submit}>
          <Icon name="search" className="search__icon" />
          <label htmlFor="site-search" className="sr-only">
            Search AathiLife
          </label>
          <input
            id="site-search"
            data-autofocus
            className="search__input"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Karungali, Rudraksha, gemstones…"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}>
            <Icon name="close" />
          </button>
        </form>

        {!dq.trim() && (
          <div className="search__popular" data-s-item>
            <p className="eyebrow">Popular searches</p>
            <div className="chips">
              {POPULAR_SEARCHES.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {dq.trim() && res && (
          <div className="search__results" aria-live="polite">
            {res.collections.length > 0 && (
              <div className="search__cols" data-s-item>
                <p className="eyebrow">Categories</p>
                <div className="chips">
                  {res.collections.slice(0, 8).map((c) => (
                    <Link key={c.handle} className="chip" to={`/collections/${c.handle}`} onClick={close}>
                      {collectionTitle(c.handle, catalog)} <span className="count">{c.p.length}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="search__count small muted">{res.products.length ? `${res.products.length.toLocaleString('en-IN')} products` : `No products match “${dq}”. Try a material such as Karungali or Spatika.`}</p>
            <ul className="search__grid">
              {res.products.slice(0, 8).map((p) => (
                <li key={p.handle}>
                  <Link to={`/products/${p.handle}`} onClick={close} className="search__hit">
                    <span className="search__thumb">
                      <Img src={p.image?.src} alt="" sizes="80px" max={240} />
                    </span>
                    <span>
                      <span className="search__title">{p.title}</span>
                      <Price price={p.price} compareAt={p.compareAt} from={p.maxPrice > p.price} className="small" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {res.products.length > 8 && (
              <button type="button" className="btn btn--solid" onClick={submit}>
                View all {res.products.length.toLocaleString('en-IN')} results <Icon name="arrow" width={16} className="arrow" />
              </button>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
