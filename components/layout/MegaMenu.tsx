'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { categoryGroups, zodiacSigns } from '@/content/taxonomy';
import type { NavCollection } from '@/lib/catalog/server';
import { cn } from '@/lib/cn';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { Icon } from '@/components/ui/Icon';
import { textLinkClass } from '@/components/ui/Button';

const GROUPS = [{ key: 'all', label: 'All' }, ...categoryGroups];

/** Desktop categories panel — same groups as the live header (All, Wood, Metal, Gender, …). */
export function MegaMenu({
  open,
  collections,
  onClose,
  onEnter,
  onLeave,
}: {
  open: boolean;
  collections: Record<string, NavCollection>;
  onClose: () => void;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const [group, setGroup] = useState('all');
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  const items = useMemo(() => {
    const list = group === 'all' ? [...new Set(categoryGroups.flatMap((g) => g.items))].filter((h) => !zodiacSigns.includes(h)) : categoryGroups.find((g) => g.key === group)!.items;
    return list.filter((h) => collections[h]);
  }, [group, collections]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !mounted) return;
    const reduce = prefersReducedMotion();
    if (open) gsap.fromTo(el, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.5, ease: 'power3.out' });
    else gsap.to(el, { autoAlpha: 0, y: -8, duration: reduce ? 0 : 0.3, ease: 'power2.in', onComplete: () => setMounted(false) });
  }, [open, mounted]);

  // Tiles are staggered by this one effect only: two tweens with different staggers on the
  // same tiles drift apart down the grid and snap the lower rows back to hidden mid-fade.
  // `overwrite` also cancels an in-flight stagger when the pointer sweeps across the groups.
  const tilesShown = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) {
      tilesShown.current = false;
      return;
    }
    const first = !tilesShown.current;
    tilesShown.current = true;
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      el.querySelectorAll('[data-tile]'),
      { autoAlpha: 0, y: first ? 14 : 10 },
      { autoAlpha: 1, y: 0, duration: first ? 0.5 : 0.4, stagger: first ? 0.012 : 0.01, delay: first ? 0.05 : 0, ease: 'power2.out', overwrite: true },
    );
  }, [group, open]);

  // Cap the panel from where it actually starts: at the top of the page the announcement bar
  // pushes the sticky header down, so a fixed `100vh - header` cap pushed the last row off-screen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    const fit = () => el.style.setProperty('--mega-top', `${Math.max(0, el.parentElement!.getBoundingClientRect().bottom)}px`);
    fit();
    window.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      id="mega-menu"
      ref={ref}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="invisible absolute inset-x-0 top-full max-h-[calc(100dvh-var(--mega-top,var(--spacing-header))-20px)] overflow-auto overscroll-contain border-y border-line bg-paper text-ink shadow-[0_40px_80px_-40px_rgb(20_32_25/0.35)]"
    >
      <div className="wrap grid grid-cols-[240px_1fr] gap-12 pt-9 pb-11">
        <div className="flex flex-col border-r border-line pr-6" role="tablist" aria-label="Category groups" aria-orientation="vertical">
          {GROUPS.map((g) => (
            <button
              key={g.key}
              type="button"
              role="tab"
              aria-selected={group === g.key}
              onMouseEnter={() => setGroup(g.key)}
              onFocus={() => setGroup(g.key)}
              onClick={() => setGroup(g.key)}
              className="group flex items-center justify-between py-2 text-left font-display text-[1.25rem] font-medium text-muted transition-[color,padding] duration-400 ease-silk hover:pl-1.5 hover:text-ink aria-selected:pl-1.5 aria-selected:text-ink"
            >
              {g.label}
              <Icon name="chevron" width={14} className="opacity-0 transition-opacity group-aria-selected:opacity-100" />
            </button>
          ))}
          <Link href="/pages/shop-categories" className={textLinkClass('mt-4.5 self-start')} onClick={onClose}>
            All categories <Icon name="arrow" width={14} />
          </Link>
        </div>
        <ul role="tabpanel" aria-label={GROUPS.find((g) => g.key === group)?.label} className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] content-start gap-x-4.5 gap-y-5.5">
          {items.map((h) => {
            const c = collections[h];
            return (
              <li key={h} data-tile>
                <Link href={`/collections/${h}`} onClick={onClose} className="group flex flex-col gap-2.5">
                  <span className="relative block aspect-square overflow-hidden rounded-card bg-paper-2">
                    {c.image && (
                      <Image
                        src={c.image}
                        alt=""
                        fill
                        sizes="150px"
                        unoptimized={c.image.startsWith('/')}
                        className="object-cover transition-transform duration-900 ease-silk group-hover:scale-106"
                      />
                    )}
                  </span>
                  <span className={cn('flex justify-between gap-2 text-sm font-medium')}>
                    {c.title}
                    <small className="text-xs font-normal text-muted">{c.count}</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
