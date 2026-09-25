'use client';
import { MAX_QTY } from '@/lib/store';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';

/** −/+ quantity control. `min={0}` lets the minus button remove a cart line. */
export function QtyStepper({ value, onChange, min = 1, size = 'md', label = 'Quantity' }: { value: number; onChange: (n: number) => void; min?: number; size?: 'md' | 'sm'; label?: string }) {
  const btn = cn('grid h-full place-items-center rounded-full transition-colors hover:bg-ink/6 disabled:opacity-40', size === 'sm' ? 'w-9' : 'w-11');
  return (
    <div role="group" aria-label={label} className={cn('inline-flex items-center rounded-full border border-line-strong', size === 'sm' ? 'h-9' : 'h-12')}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Icon name="minus" width={size === 'sm' ? 14 : 16} />
      </button>
      <output aria-live="polite" className="min-w-8 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= MAX_QTY} onClick={() => onChange(Math.min(MAX_QTY, value + 1))}>
        <Icon name="plus" width={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  );
}
