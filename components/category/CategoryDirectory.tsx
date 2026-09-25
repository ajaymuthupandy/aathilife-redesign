'use client';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { CategoryGroup, CollectionRef } from '@/lib/types';
import { useMotion } from '@/components/animations/hooks';
import { gsap } from '@/components/animations/gsap';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { chipClass, ChipCount, EmptyState } from '@/components/ui/primitives';
import { controlClass } from '@/components/ui/Field';

export type DirectoryCollection = CollectionRef & { count: number; image: string | null };

/** /pages/shop-categories — searchable, grouped category directory (every store collection stays reachable). */
export function CategoryDirectory({ groups, collections, others }: { groups: CategoryGroup[]; collections: Record<string, DirectoryCollection>; others: DirectoryCollection[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('all');
  const ref = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return groups
      .filter((g) => group === 'all' || g.key === group)
      .map((g) => ({ ...g, items: g.items.filter((h) => collections[h] && (!t || collections[h].title.toLowerCase().includes(t))) }))
      .filter((g) => g.items.length);
  }, [q, group, groups, collections]);

  // tiles settle in whenever the visible set changes
  useMotion(ref, { motion: () => void gsap.from('[data-tile]', { autoAlpha: 0, y: 24, duration: 0.6, stagger: 0.015, ease: 'power3.out' }) }, [q, group]);

  const reset = () => {
    setQ('');
    setGroup('all');
  };

  return (
    <div ref={ref}>
      <div className="relative mb-8 max-w-[560px]">
        <Icon name="search" width={18} className="absolute top-1/2 left-4.5 -translate-y-1/2 text-muted" />
        <label htmlFor="cat-q" className="sr-only">
          Search categories
        </label>
        <input id="cat-q" type="search" className={controlClass('rounded-full pl-12')} placeholder="Search categories" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar bleed mb-12 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Category groups">
        {[{ key: 'all', label: 'All' }, ...groups].map((g) => (
          <button key={g.key} type="button" className={chipClass()} aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
            {g.label}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <EmptyState title="No categories found" action={<Button variant="solid" onClick={reset}>Show all categories</Button>}>
          Try another search term or choose a different group.
        </EmptyState>
      )}

      {shown.map((g) => (
        <section key={g.key} aria-labelledby={`cg-${g.key}`} className="mb-[clamp(48px,6vw,88px)] last:mb-0">
          <h2 id={`cg-${g.key}`} className="mb-6.5 border-b border-line pb-4 text-h3">
            {g.label}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4.5 gap-y-7 md:grid-cols-4 xl:grid-cols-5">
            {g.items.map((h) => {
              const c = collections[h];
              return (
                <li key={h} data-tile>
                  <Link href={`/collections/${h}`} className="group flex flex-col gap-2">
                    <span className="relative block aspect-square overflow-hidden rounded-card bg-paper-2">
                      <Img src={c.image} alt="" fill sizes="(max-width: 767px) 50vw, 20vw" className="transition-transform duration-1000 ease-silk group-hover:scale-106" />
                    </span>
                    <span className="mt-1.5 font-display text-[1.32rem] leading-[1.15] font-semibold">{c.title}</span>
                    <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted uppercase">
                      {c.count} products <Icon name="arrow" width={14} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {group === 'all' && !q && others.length > 0 && (
        <section aria-labelledby="cg-more" className="mb-[clamp(48px,6vw,88px)] last:mb-0">
          <h2 id="cg-more" className="mb-6.5 border-b border-line pb-4 text-h3">
            More collections
          </h2>
          <div className="flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.handle} href={`/collections/${c.handle}`} className={chipClass()}>
                {c.title} <ChipCount n={c.count} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
