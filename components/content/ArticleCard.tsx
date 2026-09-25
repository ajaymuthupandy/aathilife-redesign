import Link from 'next/link';
import { assets } from '@/lib/assets';
import type { Article } from '@/lib/types';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { Img } from '@/components/ui/Img';

/** Journal article card; `lead` renders the larger feature variant. */
export function ArticleCard({ article: a, lead, tall }: { article: Article; lead?: boolean; tall?: boolean }) {
  const img = assets.blog[a.handle];
  return (
    <Link href={`/blogs/aathi-journal/${a.handle}`} className="group flex flex-col gap-2.5">
      <span className={cn('relative block overflow-hidden rounded-card bg-paper-2', lead ? (tall ? 'aspect-16/10 lg:aspect-[4/4.2]' : 'aspect-16/10 sm:aspect-16/12') : 'aspect-16/11')}>
        <Img src={img?.src || a.image} alt="" fill sizes={lead ? '(max-width: 1023px) 100vw, 45vw' : '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 30vw'} className="transition-transform duration-1100 ease-silk group-hover:scale-105" />
      </span>
      <span className="mt-1.5 text-xs font-semibold tracking-[0.12em] text-muted uppercase">
        {formatDate(a.published)} · {a.readMinutes} min read
      </span>
      <span className={cn('font-display leading-[1.12] font-semibold group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4', lead ? 'text-[clamp(1.8rem,1.3rem+1.4vw,2.7rem)]' : 'text-[clamp(1.35rem,1.1rem+0.7vw,1.75rem)]')}>
        {a.title}
      </span>
      <span className="line-clamp-3 text-sm text-ink-2">{a.summary}</span>
    </Link>
  );
}
