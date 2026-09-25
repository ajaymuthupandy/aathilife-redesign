import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { discountPct, money } from '@/lib/format';
import type { Crumb } from '@/lib/types';

/* ---------- typography ---------- */

export function Eyebrow({ children, className, as: Tag = 'p' }: { children: ReactNode; className?: string; as?: 'p' | 'span' }) {
  return (
    <Tag
      className={cn(
        'inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-eyebrow text-gold-ink on-dark:text-gold-soft',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export const leadClass = 'max-w-[58ch] text-md text-muted on-dark:text-on-dark-muted';

/** Italic serif accent used inside headings ("Aathi Life", "& tradition"). */
export const Accent = ({ children, className }: { children: ReactNode; className?: string }) => <em className={cn('font-normal italic', className)}>{children}</em>;

/* ---------- chips & badges ---------- */

export const chipClass = (className?: string) =>
  cn(
    'inline-flex min-h-10 max-w-full flex-none items-center gap-1.5 rounded-full border border-line-strong px-4 py-1.5 text-left text-xs font-medium uppercase tracking-[0.08em] transition-colors duration-300',
    'hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-on-dark aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-on-dark',
    className,
  );

export const ChipCount = ({ n }: { n: number }) => <span className="text-2xs opacity-70">{n}</span>;

export function Badge({ tone = 'paper', children }: { tone?: 'paper' | 'sale' | 'soldout'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-2xs font-semibold uppercase tracking-[0.1em]',
        tone === 'sale' ? 'bg-forest text-on-dark' : tone === 'soldout' ? 'bg-stone text-ink-2' : 'bg-paper text-forest',
      )}
    >
      {children}
    </span>
  );
}

/* ---------- price ---------- */

export function PriceTag({ price, compareAt, from, className }: { price: number; compareAt: number | null; from?: boolean; className?: string }) {
  const off = discountPct(price, compareAt);
  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums', className)}>
      <span className="font-semibold text-ink">
        {from && 'From '}
        {money(price)}
      </span>
      {off > 0 && (
        <>
          <span className="text-[0.9em] text-muted line-through">
            <span className="sr-only">Regular price </span>
            {money(compareAt!)}
          </span>
          <span className="text-[0.85em] font-semibold tracking-[0.02em] text-gold-ink">{off}% off</span>
        </>
      )}
    </div>
  );
}

/* ---------- navigation aids ---------- */

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted on-dark:text-on-dark-muted">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            {i > 0 && (
              <span aria-hidden="true" className="opacity-50">
                /
              </span>
            )}
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="transition-colors hover:text-ink on-dark:hover:text-on-dark">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink on-dark:text-on-dark">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- page furniture ---------- */

/** Inner-page masthead. */
export function PageHero({ eyebrow, title, lead, crumbs, children }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <header className="border-b border-line pt-[clamp(20px,3vw,40px)] pb-[clamp(32px,4.5vw,64px)]">
      <div className="wrap">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="mt-[clamp(20px,3.5vw,44px)] flex max-w-[980px] flex-col gap-5.5">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="text-h1" data-reveal-text="now">
            {title}
          </h1>
          {lead && (
            <div className={leadClass} data-reveal>
              {lead}
            </div>
          )}
          {children}
        </div>
      </div>
    </header>
  );
}

export function SectionHead({ eyebrow, title, body, action, id }: { eyebrow?: string; title: ReactNode; body?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-[clamp(36px,5vw,64px)] flex flex-col items-start justify-between gap-6 md:flex-row md:items-end md:gap-8">
      <div className="flex max-w-[760px] flex-col gap-4.5">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 id={id} className="text-h2" data-reveal-text>
          {title}
        </h2>
        {body && (
          <p className={leadClass} data-reveal>
            {body}
          </p>
        )}
      </div>
      {action && <div data-reveal>{action}</div>}
    </div>
  );
}

/** Compact rail/section heading (eyebrow + h3-sized title). */
export function RailHead({ eyebrow, title, id, children }: { eyebrow?: string; title: ReactNode; id?: string; children?: ReactNode }) {
  return (
    <div className="mb-9 flex items-end justify-between gap-6">
      <div className="flex flex-col gap-3.5">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 id={id} className="text-h3" data-reveal-text>
          {title}
        </h2>
      </div>
      {children && <div className="flex items-center gap-1.5">{children}</div>}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4.5 py-[clamp(24px,4vw,48px)] text-center">
      <p className="font-display text-h3">{title}</p>
      {children && <div className="max-w-[46ch] text-muted">{children}</div>}
      {action}
    </div>
  );
}

export function Notice({ icon, children, className }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-card bg-paper-2 px-4.5 py-4 text-sm text-ink-2 [&_a]:underline [&_a]:underline-offset-3', className)}>
      <span className="mt-0.5 flex-none text-gold-ink [&>svg]:size-[18px]">{icon}</span>
      <div>{children}</div>
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status">
      <span className="size-10.5 animate-spin rounded-full border border-line-strong border-t-gold" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export const skeletonClass = 'animate-shimmer rounded-card bg-[linear-gradient(100deg,var(--color-paper-2)_30%,#f1eadd_50%,var(--color-paper-2)_70%)] [background-size:300%_100%]';

export const Divider = () => <hr className="h-px border-0 bg-line" />;
