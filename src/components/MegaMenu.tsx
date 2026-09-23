import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryGroups, zodiacSigns } from '@/data/taxonomy';
import { useCatalog } from '@/lib/catalog';
import { categoryImage, collectionTitle } from '@/lib/assets';
import { gsap, prefersReducedMotion } from '@/animations/gsap';
import { Img } from './Img';
import { Icon } from './Icon';

/** Desktop categories panel — same groups as the live header (All, Wood, Metal, Gender, …). */
export function MegaMenu({ open, onClose, onEnter, onLeave }: { open: boolean; onClose: () => void; onEnter: () => void; onLeave: () => void }) {
  const { catalog } = useCatalog();
  const [group, setGroup] = useState('all');
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);

  const items = useMemo(() => {
    const list = group === 'all' ? [...new Set(categoryGroups.flatMap((g) => g.items))].filter((h) => !zodiacSigns.includes(h)) : categoryGroups.find((g) => g.key === group)!.items;
    return list.filter((h) => !catalog || catalog.collectionByHandle.get(h)?.p.length);
  }, [group, catalog]);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !mounted) return;
    const reduce = prefersReducedMotion();
    if (open) {
      gsap.fromTo(el, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.5, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('.mega__tile'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.5, stagger: 0.012, ease: 'power2.out', delay: 0.05 });
    } else {
      gsap.to(el, { autoAlpha: 0, y: -8, duration: reduce ? 0 : 0.3, ease: 'power2.in', onComplete: () => setMounted(false) });
    }
  }, [open, mounted]);

  useLayoutEffect(() => {
    if (!open || !ref.current || prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.mega__tile'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.01, ease: 'power2.out' });
  }, [group, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div id="mega-menu" ref={ref} className="mega" onMouseEnter={onEnter} onMouseLeave={onLeave} style={{ visibility: 'hidden' }}>
      <div className="container mega__inner">
        <div className="mega__groups" role="tablist" aria-label="Category groups" aria-orientation="vertical">
          {[{ key: 'all', label: 'All' }, ...categoryGroups].map((g) => (
            <button key={g.key} type="button" role="tab" aria-selected={group === g.key} className="mega__group" onMouseEnter={() => setGroup(g.key)} onFocus={() => setGroup(g.key)} onClick={() => setGroup(g.key)}>
              {g.label}
              <Icon name="chevron" />
            </button>
          ))}
          <Link to="/pages/shop-categories" className="link mega__all" onClick={onClose}>
            All categories <Icon name="arrow" width={14} />
          </Link>
        </div>
        <ul className="mega__grid" role="tabpanel">
          {items.map((h) => {
            const img = categoryImage(h, catalog);
            const count = catalog?.collectionByHandle.get(h)?.p.length;
            return (
              <li key={h} className="mega__tile">
                <Link to={`/collections/${h}`} onClick={onClose}>
                  <span className="mega__img">
                    <Img src={img?.src} alt="" sizes="120px" max={360} />
                  </span>
                  <span className="mega__label">
                    {collectionTitle(h, catalog)}
                    {count ? <small>{count}</small> : null}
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
