import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** One label/value row in cart and checkout summaries. */
export function SummaryRow({ label, value, tone }: { label: ReactNode; value: ReactNode; tone?: 'save' | 'total' | 'muted' }) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4 tabular-nums',
        tone === 'total' && 'font-display text-[1.6rem] font-semibold',
        tone === 'save' && 'text-sm font-semibold text-success',
      )}
    >
      <span>{label}</span>
      <span className={cn(tone === 'muted' && 'text-muted')}>{value}</span>
    </div>
  );
}
