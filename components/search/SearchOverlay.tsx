'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useMemo, useState, type FormEvent } from 'react';
import { POPULAR_SEARCHES } from '@/content/navigation';
import { useUI } from '@/lib/store';
import { useCatalog } from '@/lib/catalog/client';
import { collectionTitle, searchCatalog } from '@/lib/catalog/shared';
import { number } from '@/lib/format';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { Drawer } from '@/components/ui/Drawer';
import { Icon } from '@/components/ui/Icon';
import { Img } from '@/components/ui/Img';
import { Arrow, Button, iconButtonClass } from '@/components/ui/Button';
import { chipClass, ChipCount, Eyebrow, PriceTag } from '@/components/ui/primitives';

/** Full-width search panel: instant results across titles, categories, tags and product types. */
export function SearchOverlay() {
  const ui = useUI();
  const router = useRouter();
  const open = ui.panel === 'search';
  // the catalogue downloads the first time search opens
  const { catalog, error } = useCatalog(open);
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const res = useMemo(() => (catalog ? searchCatalog(catalog, dq) : null), [catalog, dq]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!q.trim()) return;
    ui.close();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  const entered = (panel: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.from(panel.querySelectorAll('[data-s-item]'), { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
  };

  return (
    <Drawer open={open} onClose={ui.close} label="Search" side="top" onEntered={entered}>
      <div className="wrap pt-5 pb-11">
        <form role="search" onSubmit={submit} className="flex items-center gap-3.5 border-b border-ink pb-2.5">
          <Icon name="search" className="size-6 flex-none" />
          <label htmlFor="site-search" className="sr-only">
            Search AathiLife
          </label>
          <input
            id="site-search"
            data-autofocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Karungali, Rudraksha, gemstones…"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 border-0 bg-transparent py-2 font-display text-[clamp(1.6rem,1.2rem+2vw,2.8rem)] font-medium placeholder:text-muted-2 focus:outline-none"
          />
          <button type="button" className={iconButtonClass()} aria-label="Close search" onClick={ui.close}>
            <Icon name="close" />
          </button>
        </form>

        {!dq.trim() && (
          <div className="mt-7 flex flex-col gap-3.5" data-s-item>
            <Eyebrow>Popular searches</Eyebrow>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((s) => (
                <button key={s} type="button" className={chipClass()} onClick={() => setQ(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {dq.trim() && !res && <p className="mt-7 text-sm text-muted">{error ? 'Search is unavailable right now — please refresh and try again.' : 'Loading the catalogue…'}</p>}

        {dq.trim() && res && (
          <div aria-live="polite">
            {res.collections.length > 0 && (
              <div className="mt-7 flex flex-col gap-3.5" data-s-item>
                <Eyebrow>Categories</Eyebrow>
                <div className="flex flex-wrap gap-2">
                  {res.collections.slice(0, 8).map((c) => (
                    <Link key={c.handle} className={chipClass()} href={`/collections/${c.handle}`} onClick={ui.close}>
                      {collectionTitle(c.handle, catalog)} <ChipCount n={c.p.length} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-7 mb-3.5 text-sm text-muted">
              {res.products.length ? `${number(res.products.length)} products` : `No products match “${dq}”. Try a material such as Karungali or Spatika.`}
            </p>
            <ul className="mb-7 grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-x-7 gap-y-2.5">
              {res.products.slice(0, 8).map((p) => (
                <li key={p.handle}>
                  <Link href={`/products/${p.handle}`} onClick={ui.close} className="-m-2 flex items-center gap-3.5 rounded-card p-2 transition-colors hover:bg-paper-2 focus-visible:bg-paper-2">
                    <span className="relative h-[76px] w-16 flex-none overflow-hidden rounded-sm bg-paper-2">
                      <Img src={p.image?.src} alt="" fill sizes="64px" />
                    </span>
                    <span>
                      <span className="mb-1 block font-display text-[1.12rem] leading-tight font-semibold">{p.title}</span>
                      <PriceTag price={p.price} compareAt={p.compareAt} from={p.maxPrice > p.price} className="text-sm" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {res.products.length > 8 && (
              <Button variant="solid" onClick={() => submit()}>
                View all {number(res.products.length)} results <Arrow />
              </Button>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
