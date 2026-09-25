'use client';
import { useUI } from '@/lib/store';
import { cn } from '@/lib/cn';

/** Polite status toast (wishlist saves, add-to-cart without drawer). */
export function Toast() {
  const { toast } = useUI();
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed bottom-6 left-1/2 z-400 max-w-[calc(100vw-32px)] -translate-x-1/2 truncate rounded-full bg-forest-deep px-5.5 py-3.5 text-sm font-medium text-on-dark shadow-lift',
        'transition-[opacity,translate] duration-400 ease-silk',
        toast ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
      )}
    >
      {toast}
    </div>
  );
}
