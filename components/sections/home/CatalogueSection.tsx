'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CollectionRef, ProductSummary } from '@/lib/types';
import { useCatalog } from '@/lib/catalog/client';
import { collectionProducts, sortProducts } from '@/lib/catalog/shared';
import { number } from '@/lib/format';
import { useReveals } from '@/components/animations/hooks';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { ProductCard, ProductCardSkeleton, productGridClass } from '@/components/product/ProductCard';
import { Icon } from '@/components/ui/Icon';
import { Arrow, buttonClass, TextLink } from '@/components/ui/Button';
import { Accent, chipClass, Eyebrow } from '@/components/ui/primitives';

/**
 * Homepage catalogue: category chips over the full catalogue with a staggered
 * grid. The first ("Top moving") set is server-rendered; the catalogue loads
 * in the background as the section approaches, so switching chips is instant.
 */
export function CatalogueSection({ chips, initial, total }: { chips: CollectionRef[]; initial: ProductSummary[]; total: number }) {
  const ref = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { catalog } = useCatalog(near);
  const [active, setActive] = useState('all');
  useReveals(ref);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setNear(true), { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const list = useMemo(() => {
    if (active === 'all') return initial;
    return catalog ? sortProducts(collectionProducts(catalog, active), 'featured').slice(0, 8) : null;
  }, [catalog, active, initial]);

  const choose = (h: string) => {
    if (h === active) return;
    setNear(true);
    const cards = grid.current?.children;
    if (cards && !prefersReducedMotion()) gsap.to(cards, { autoAlpha: 0, y: 16, duration: 0.25, stagger: 0.02, ease: 'power2.in', onComplete: () => setActive(h) });
    else setActive(h);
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
  }, [active, !!list]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeTitle = chips.find((c) => c.handle === active)?.title || '';

  return (
    <section ref={ref} id="products" aria-labelledby="catalogue-title" className="scroll-mt-header pt-section pb-section-tight">
      <div className="wrap">
        <div className="mb-9 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="flex max-w-[900px] flex-col gap-4.5">
            <Eyebrow>Aathi Life catalogue</Eyebrow>
            <h2 id="catalogue-title" className="text-h2" data-reveal-text>
              {number(total)} sacred items. <Accent>Chosen with care.</Accent>
            </h2>
          </div>
          <TextLink href="/collections/all" data-reveal>
            View all products <Icon name="arrow" width={14} />
          </TextLink>
        </div>
        <div className="no-scrollbar bleed mb-11 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter products by category">
          {chips.map((c) => (
            <button key={c.handle} type="button" className={chipClass()} aria-pressed={active === c.handle} onClick={() => choose(c.handle)}>
              {c.handle === 'all' ? 'Top moving' : c.title}
            </button>
          ))}
        </div>
        <div className={productGridClass} ref={grid} data-stagger aria-live="polite" aria-busy={!list}>
          {list ? list.map((p, i) => <ProductCard key={p.handle} product={p} priority={i < 2} />) : Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
        </div>
        <div className="mt-12 flex justify-center">
          <Link href={active === 'all' ? '/collections/top-moving-products' : `/collections/${active}`} className={buttonClass({ variant: 'solid' })}>
            View all {active === 'all' ? 'top moving products' : activeTitle} <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
