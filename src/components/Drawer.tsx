import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { gsap, prefersReducedMotion } from '@/animations/gsap';

interface Props {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: 'left' | 'right' | 'top';
  id?: string;
  className?: string;
  children: ReactNode;
  /** called after the entrance tween (for staggered inner content) */
  onEntered?: (panel: HTMLElement) => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Modal side panel: focus-trapped, Escape to close, scroll-locked, GSAP enter/exit. */
export function Drawer({ open, onClose, label, side = 'right', id, className = '', children, onEntered }: Props) {
  const [mounted, setMounted] = useState(open);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement as HTMLElement;
      setMounted(true);
    }
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted || !panel.current) return;
    const reduce = prefersReducedMotion();
    const from = side === 'left' ? { xPercent: -100 } : side === 'top' ? { yPercent: -100 } : { xPercent: 100 };
    const to = side === 'top' ? { yPercent: 0 } : { xPercent: 0 };
    if (open) {
      document.body.classList.add('is-locked');
      gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduce ? 0 : 0.5 });
      gsap.fromTo(panel.current, from, {
        ...to,
        duration: reduce ? 0 : 0.75,
        ease: 'expo.out',
        onComplete: () => panel.current && onEntered?.(panel.current),
      });
      const first = panel.current.querySelector<HTMLElement>('[data-autofocus]') || panel.current.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus({ preventScroll: true });
    } else {
      gsap.to(backdrop.current, { autoAlpha: 0, duration: reduce ? 0 : 0.35 });
      gsap.to(panel.current, {
        ...from,
        duration: reduce ? 0 : 0.45,
        ease: 'power3.in',
        onComplete: () => {
          setMounted(false);
          // another drawer may have opened meanwhile (e.g. menu → search): keep the lock then
          if (document.querySelectorAll('.drawer').length <= 1) {
            document.body.classList.remove('is-locked');
            lastFocus.current?.focus?.({ preventScroll: true });
          }
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  useEffect(() => () => document.body.classList.remove('is-locked'), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const els = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  return createPortal(
    <div className={`drawer drawer--${side} ${className}`}>
      <div ref={backdrop} className="drawer__backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={panel} id={id} className="drawer__panel" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>,
    document.body,
  );
}
