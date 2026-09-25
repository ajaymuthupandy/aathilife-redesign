'use client';
import { useId, useRef, useState, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '@/components/animations/gsap';
import { cn } from '@/lib/cn';

export interface AccordionItem {
  id?: string;
  title: ReactNode;
  content: ReactNode;
}

/**
 * Accessible disclosure accordion (button + region, aria-expanded/controls).
 * GSAP animates height/opacity; reduced-motion users get an instant toggle.
 * Collapsed panels stay in the DOM (hidden) so their text is still indexable.
 */
export function Accordion({
  items,
  single = true,
  defaultOpen = -1,
  headingLevel = 3,
  tone = 'light',
}: {
  items: AccordionItem[];
  single?: boolean;
  defaultOpen?: number;
  headingLevel?: 2 | 3 | 4;
  tone?: 'light' | 'dark';
}) {
  const uid = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen >= 0 ? [defaultOpen] : []));
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const H = `h${headingLevel}` as 'h3';
  const dark = tone === 'dark';

  const animate = (i: number, show: boolean) => {
    const el = panels.current[i];
    if (!el) return;
    gsap.killTweensOf(el);
    if (prefersReducedMotion()) {
      el.hidden = !show;
      return;
    }
    if (show) {
      el.hidden = false;
      gsap.fromTo(el, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'height' });
    } else {
      gsap.to(el, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => void (el.hidden = true) });
    }
  };

  const toggle = (i: number) => {
    const wasOpen = open.has(i);
    const next = new Set(single ? [] : open);
    if (single) open.forEach((j) => j !== i && animate(j, false));
    if (wasOpen) next.delete(i);
    else next.add(i);
    animate(i, !wasOpen);
    setOpen(next);
  };

  return (
    <div className={cn('border-t', dark ? 'border-line-light' : 'border-line')}>
      {items.map((it, i) => {
        const bid = `${uid}-b${i}`;
        const pid = `${uid}-p${i}`;
        const isOpen = open.has(i);
        return (
          <div key={it.id || i} id={it.id} className={cn('border-b', dark ? 'border-line-light' : 'border-line')}>
            <H className="m-0">
              <button
                type="button"
                id={bid}
                aria-expanded={isOpen}
                aria-controls={pid}
                onClick={() => toggle(i)}
                className="group flex w-full items-center justify-between gap-6 py-5.5 text-left font-display text-[clamp(1.2rem,1.02rem+0.5vw,1.45rem)] leading-snug font-semibold"
              >
                <span>{it.title}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative size-8 flex-none rounded-full border transition-colors duration-300',
                    dark ? 'border-line-light' : 'border-line-strong',
                    'group-aria-expanded:border-forest group-aria-expanded:bg-forest group-aria-expanded:text-on-dark',
                    "before:absolute before:top-1/2 before:left-1/2 before:h-px before:w-3 before:-translate-1/2 before:bg-current before:content-['']",
                    "after:absolute after:top-1/2 after:left-1/2 after:h-px after:w-3 after:-translate-1/2 after:rotate-90 after:bg-current after:transition-transform after:duration-400 after:content-[''] group-aria-expanded:after:rotate-0",
                  )}
                />
              </button>
            </H>
            <div
              id={pid}
              role="region"
              aria-labelledby={bid}
              className="overflow-hidden"
              hidden={!(defaultOpen === i)}
              ref={(el) => {
                panels.current[i] = el;
              }}
            >
              <div className={cn('max-w-[78ch] pr-2 pb-6.5 leading-[1.8] sm:pr-14', dark ? 'text-on-dark-muted' : 'text-ink-2')}>{it.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
