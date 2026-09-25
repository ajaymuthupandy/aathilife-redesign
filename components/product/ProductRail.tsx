import type { ProductSummary } from '@/lib/types';
import { cn } from '@/lib/cn';
import { Reveal } from '@/components/animations/Reveal';
import { ProductCard } from './ProductCard';
import { ScrollRail } from './ScrollRail';

/** Horizontal product rail — native touch scrolling with snap, arrow buttons for pointer users. */
export function ProductRail({ eyebrow, title, href, products, tone, id }: { eyebrow?: string; title: string; href?: string; products: ProductSummary[]; tone?: 'stone'; id?: string }) {
  if (!products.length) return null;
  return (
    <Reveal as="section" aria-labelledby={id} className={cn('py-section-tight', tone === 'stone' && 'bg-paper-2')}>
      <ScrollRail eyebrow={eyebrow} title={title} href={href} titleId={id} trackClass="auto-cols-[62vw] sm:auto-cols-[clamp(220px,21vw,300px)]">
        {products.map((p) => (
          <ProductCard key={p.handle} product={p} />
        ))}
      </ScrollRail>
    </Reveal>
  );
}
