import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { collectionProducts, sortProducts, useCatalog } from '@/lib/catalog';
import { collectionTitle } from '@/lib/assets';
import { useScrollReveal, useTextReveal } from '@/animations/hooks';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';

/** Homepage catalogue: category filter chips over the live catalogue, staggered grid. */
export function CatalogueSection() {
  const ref = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { catalog } = useCatalog();
  const [active, setActive] = useState('all');
  useTextReveal(ref);
  useScrollReveal(ref, [!!catalog]);

  const list = useMemo(() => {
    if (!catalog) return [];
    const base = active === 'all' ? catalog.collectionByHandle.get('top-moving-products')?.p.map((i) => catalog.products[i]) || catalog.products : collectionProducts(catalog, active);
    return sortProducts(base, 'featured').slice(0, 8);
  }, [catalog, active]);

  const choose = (h: string) => {
    if (h === active) return;
    const cards = grid.current?.children;
    if (cards && !prefersReducedMotion()) {
      gsap.to(cards, { autoAlpha: 0, y: 16, duration: 0.25, stagger: 0.02, ease: 'power2.in', onComplete: () => setActive(h) });
    } else setActive(h);
  };
  // animate the (possibly reused) cards back in after a filter change
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const cards = grid.current?.children;
    if (!cards) return;
    if (prefersReducedMotion()) gsap.set(cards, { autoAlpha: 1, y: 0 });
    else gsap.fromTo(cards, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out', overwrite: true });
  }, [active]);

  const total = catalog?.products.length;

  return (
    <section className="section catalogue" ref={ref} id="products" aria-labelledby="catalogue-title">
      <div className="container">
        <div className="catalogue__head">
          <div>
            <p className="eyebrow eyebrow--line">Aathi Life catalogue</p>
            <h2 id="catalogue-title" className="h2" data-reveal-text>
              {total ? `${total.toLocaleString('en-IN')} sacred items.` : '1,000+ sacred items.'} <em className="accent">Chosen with care.</em>
            </h2>
          </div>
          <Link to="/collections/all" className="link" data-reveal>
            View all products <Icon name="arrow" width={14} />
          </Link>
        </div>
        <div className="chips chips--scroll catalogue__chips" role="group" aria-label="Filter products by category">
          {home.catalogueChips.map((h) => (
            <button key={h} type="button" className="chip" aria-pressed={active === h} onClick={() => choose(h)}>
              {h === 'all' ? 'Top moving' : collectionTitle(h, catalog)}
            </button>
          ))}
        </div>
        <div className="product-grid" ref={grid} data-stagger aria-live="polite">
          {catalog ? list.map((p, i) => <ProductCard key={p.handle} product={p} priority={i < 2} />) : Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
        </div>
        <div className="catalogue__foot">
          <Link to={active === 'all' ? '/collections/top-moving-products' : `/collections/${active}`} className="btn btn--solid">
            View all {active === 'all' ? 'top moving products' : collectionTitle(active, catalog)} <Icon name="arrow" width={16} className="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
