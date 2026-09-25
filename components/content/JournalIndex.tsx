import Link from 'next/link';
import type { Article } from '@/lib/types';
import { cn } from '@/lib/cn';
import { Reveal } from '@/components/animations/Reveal';
import { Accent, chipClass, PageHero } from '@/components/ui/primitives';
import { ArticleCard } from './ArticleCard';

export const tagLabel = (t: string) => t.replace(/-/g, ' ');

/** Aathi Journal listing (all articles, or one topic). */
export function JournalIndex({ articles, tags, tag }: { articles: Article[]; tags: string[]; tag?: string }) {
  return (
    <Reveal deps={[tag]}>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, ...(tag ? [{ label: 'Blogs', href: '/blogs/aathi-journal' }, { label: tagLabel(tag) }] : [{ label: 'Blogs' }])]}
        eyebrow="Aathi Journal"
        title={
          <>
            Spiritual guides &amp; <Accent>product education</Accent>
          </>
        }
        lead="How our malas are made, how to choose and care for sacred materials, and the traditions behind them."
      />
      <section className="wrap py-section-tight">
        {tags.length > 0 && (
          <nav className="no-scrollbar bleed mb-12 flex gap-2 overflow-x-auto pb-1" aria-label="Journal topics">
            <Link className={chipClass()} href="/blogs/aathi-journal" aria-current={!tag ? 'page' : undefined}>
              All
            </Link>
            {tags.map((t) => (
              <Link key={t} className={chipClass()} href={`/blogs/aathi-journal/tagged/${t}`} aria-current={tag === t ? 'page' : undefined}>
                {tagLabel(t)}
              </Link>
            ))}
          </nav>
        )}
        <ul className="grid grid-cols-1 gap-x-[clamp(18px,2.4vw,36px)] gap-y-[clamp(36px,4vw,64px)] sm:grid-cols-2 lg:grid-cols-3" data-stagger>
          {articles.map((a, i) => {
            const lead = i === 0 && !tag;
            return (
              <li key={a.handle} className={cn(lead && 'sm:col-span-2 lg:row-span-2')}>
                <ArticleCard article={a} lead={lead} />
              </li>
            );
          })}
        </ul>
      </section>
    </Reveal>
  );
}
