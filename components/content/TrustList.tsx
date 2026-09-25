import { home } from '@/content/copy';
import { cn } from '@/lib/cn';

/** The four AathiLife promises (homepage FAQ section and product pages). */
export function TrustList({ className }: { className?: string }) {
  return (
    <ul className={cn('grid gap-8 border-t border-line pt-9 sm:grid-cols-2 lg:grid-cols-4', className)} data-stagger>
      {home.trust.map((t) => (
        <li key={t.n}>
          <span className="text-xs font-semibold tracking-[0.2em] text-gold-ink">{t.n}</span>
          <h3 className="mt-2.5 mb-2 text-[1.55rem] font-semibold">{t.title}</h3>
          <p className="m-0 text-sm text-ink-2">{t.body}</p>
        </li>
      ))}
    </ul>
  );
}
