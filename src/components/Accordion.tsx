import { useId, useRef, useState, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '@/animations/gsap';

export interface AccordionItem {
  id?: string;
  title: ReactNode;
  content: ReactNode;
}

/**
 * Accessible disclosure accordion (button + region, aria-expanded/controls).
 * GSAP animates height/opacity; the panel stays keyboard-reachable and
 * `hidden` is only applied once collapsed.
 */
export function Accordion({ items, single = true, defaultOpen = -1, headingLevel = 3 }: { items: AccordionItem[]; single?: boolean; defaultOpen?: number; headingLevel?: 2 | 3 | 4 }) {
  const uid = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen >= 0 ? [defaultOpen] : []));
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  // initial visibility only — afterwards `hidden` is owned by animate() so close tweens can finish
  const initial = useRef(open);
  const H = `h${headingLevel}` as 'h3';

  const animate = (i: number, show: boolean) => {
    const el = panels.current[i];
    if (!el) return;
    if (prefersReducedMotion()) {
      el.hidden = !show;
      return;
    }
    gsap.killTweensOf(el);
    if (show) {
      el.hidden = false;
      gsap.fromTo(el, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'height' });
    } else {
      gsap.to(el, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => void (el.hidden = true) });
    }
  };

  const toggle = (i: number) => {
    setOpen((prev) => {
      const next = new Set(single ? [] : prev);
      const wasOpen = prev.has(i);
      if (single) prev.forEach((j) => j !== i && animate(j, false));
      if (wasOpen) next.delete(i);
      else next.add(i);
      animate(i, !wasOpen);
      return next;
    });
  };

  return (
    <div className="accordion">
      {items.map((it, i) => {
        const bid = `${uid}-b${i}`;
        const pid = `${uid}-p${i}`;
        const isOpen = open.has(i);
        return (
          <div className="accordion__item" key={it.id || i} id={it.id}>
            <H style={{ margin: 0 }}>
              <button type="button" id={bid} className="accordion__trigger" aria-expanded={isOpen} aria-controls={pid} onClick={() => toggle(i)}>
                <span>{it.title}</span>
                <span className="accordion__icon" aria-hidden="true" />
              </button>
            </H>
            <div
              id={pid}
              role="region"
              aria-labelledby={bid}
              className="accordion__panel"
              hidden={!initial.current.has(i)}
              ref={(el) => {
                panels.current[i] = el;
              }}
            >
              <div className="accordion__content">{it.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
