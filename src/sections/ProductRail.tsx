import { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/lib/types';
import { useScrollReveal, useTextReveal } from '@/animations/hooks';
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';

/** Horizontal product rail — native touch scrolling with snap, arrow buttons for pointer users. */
export function ProductRail({ eyebrow, title, to, products, tone }: { eyebrow?: string; title: string; to?: string; products: ProductSummary[] | null; tone?: 'stone' }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useTextReveal(ref);
  useScrollReveal(ref, [!!products]);
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section className={`section section--tight rail ${tone === 'stone' ? 'section--stone' : ''}`} ref={ref}>
      <div className="container">
        <div className="rail__head">
          <div>
            {eyebrow && <p className="eyebrow eyebrow--line">{eyebrow}</p>}
            <h2 className="h3" data-reveal-text>
              {title}
            </h2>
          </div>
          <div className="rail__nav">
            {to && (
              <Link to={to} className="link">
                View all <Icon name="arrow" width={14} />
              </Link>
            )}
            <button type="button" className="icon-btn rail__btn" aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}>
              <Icon name="arrowLeft" />
            </button>
            <button type="button" className="icon-btn rail__btn" aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}>
              <Icon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <div className="rail__track" ref={track} data-stagger>
        {products ? products.map((p) => <ProductCard key={p.handle} product={p} />) : Array.from({ length: 5 }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </section>
  );
}
