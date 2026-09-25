import { about } from '@/content/copy';
import { cn } from '@/lib/cn';

/** Recognition & awards (About and Yoga Classes). */
export function Timeline({ compact }: { compact?: boolean }) {
  return (
    <ol className="mt-12 border-t border-line-strong" data-stagger>
      {about.awards.items.map((a) => (
        <li key={a.title} className={cn('grid gap-2 border-b border-line py-7 md:gap-6', compact ? 'md:grid-cols-[110px_1fr]' : 'md:grid-cols-[180px_1fr]')}>
          <span className="font-display text-[2rem] leading-none font-medium text-gold-ink">{a.year}</span>
          <div>
            <h3 className="text-h4 font-semibold">{a.title}</h3>
            <p className="mt-2.5 max-w-[70ch] text-ink-2">{a.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
