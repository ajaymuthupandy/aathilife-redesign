'use client';
import { Children, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';
import { iconButtonClass, TextLink } from '@/components/ui/Button';
import { RailHead } from '@/components/ui/primitives';

/** Heading + snap-scrolling track with previous/next buttons (pointer devices). */
export function ScrollRail({
  eyebrow,
  title,
  href,
  hrefLabel = 'View all',
  titleId,
  trackClass,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  href?: string;
  hrefLabel?: string;
  titleId?: string;
  trackClass?: string;
  children: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  };
  const label = typeof title === 'string' ? title : 'items';
  return (
    <>
      <div className="wrap">
        <RailHead eyebrow={eyebrow} title={title} id={titleId}>
          {href && (
            <TextLink href={href} className="md:mr-3.5">
              {hrefLabel} <Icon name="arrow" width={14} />
            </TextLink>
          )}
          <button type="button" className={iconButtonClass('hidden border border-line-strong md:inline-grid')} aria-label={`Scroll ${label} left`} onClick={() => go(-1)}>
            <Icon name="arrowLeft" />
          </button>
          <button type="button" className={iconButtonClass('hidden border border-line-strong md:inline-grid')} aria-label={`Scroll ${label} right`} onClick={() => go(1)}>
            <Icon name="arrow" />
          </button>
        </RailHead>
      </div>
      <ul ref={track} data-stagger className={cn('no-scrollbar rail-pad grid snap-x snap-mandatory grid-flow-col gap-[clamp(14px,1.6vw,24px)] overflow-x-auto pb-2', trackClass)}>
        {Children.map(children, (child) => (
          <li className="min-w-0 snap-start">{child}</li>
        ))}
      </ul>
    </>
  );
}
