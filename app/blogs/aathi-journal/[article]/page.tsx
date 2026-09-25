import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { site, whatsappMessage } from '@/content/site';
import { assets } from '@/lib/assets';
import { getJournal } from '@/lib/catalog/server';
import { formatDate } from '@/lib/format';
import { absolute, breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { ArticleCard } from '@/components/content/ArticleCard';
import { Img } from '@/components/ui/Img';
import { Icon } from '@/components/ui/Icon';
import { Prose } from '@/components/ui/Prose';
import { buttonClass, TextLink } from '@/components/ui/Button';
import { Breadcrumbs, Eyebrow, leadClass, RailHead } from '@/components/ui/primitives';

type Props = { params: Promise<{ article: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getJournal().articles.map((a) => ({ article: a.handle }));

const find = (handle: string) => getJournal().articles.find((a) => a.handle === handle);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = find((await params).article);
  if (!a) return {};
  return buildMetadata({ title: a.title, description: a.summary, path: `/blogs/aathi-journal/${a.handle}`, image: assets.blog[a.handle]?.src || a.image, type: 'article' });
}

export default async function ArticlePage({ params }: Props) {
  const a = find((await params).article);
  if (!a) notFound();
  const all = getJournal().articles;
  const idx = all.indexOf(a);
  const related = [...all.slice(idx + 1), ...all.slice(0, idx)].slice(0, 3);
  const img = assets.blog[a.handle];
  const path = `/blogs/aathi-journal/${a.handle}`;

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.title,
      description: a.summary,
      datePublished: a.published,
      author: { '@type': 'Organization', name: a.author },
      publisher: { '@type': 'Organization', name: 'AathiLife' },
      image: a.image || undefined,
      mainEntityOfPage: absolute(path),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs/aathi-journal' },
      { name: a.title, path },
    ]),
  ];

  return (
    <Reveal as="article">
      <JsonLd data={ld} />
      <header className="wrap pt-[clamp(28px,4vw,48px)]">
        <div className="flex max-w-[1100px] flex-col gap-5.5">
        <Breadcrumbs className="mb-6" items={[{ label: 'Home', href: '/' }, { label: 'Blogs', href: '/blogs/aathi-journal' }, { label: a.title }]} />
        <Eyebrow>
          Aathi Journal · {formatDate(a.published)} · {a.readMinutes} min read
        </Eyebrow>
        <h1 className="max-w-[20ch] text-h1" data-reveal-text="now">
          {a.title}
        </h1>
        <p className={leadClass} data-reveal>
          {a.summary}
        </p>
        </div>
      </header>
      {(img || a.image) && (
        <div className="wrap mt-[clamp(28px,3.5vw,48px)]">
          <div data-reveal-image className="relative aspect-16/10 max-h-[78vh] w-full overflow-hidden rounded-panel bg-paper-2 md:aspect-16/8">
            <Img src={img?.src || a.image} alt="" fill sizes="100vw" priority />
          </div>
        </div>
      )}
      <div className="wrap"><div className="mx-auto max-w-(--container-prose) py-[clamp(32px,4.5vw,64px)]">
        <Prose html={a.content} className="text-[1.06rem]" />
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4.5 rounded-panel bg-paper-2 p-7">
          <p className="m-0 font-display text-[1.4rem] font-medium">Have a question about this? Our team replies on WhatsApp all day.</p>
          <a className={buttonClass({ variant: 'solid' })} href={whatsappMessage(`Hello AathiLife, I read "${a.title}" and have a question.`)} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" width={16} /> Ask {site.displayName}
          </a>
        </div>
      </div></div>
      <section className="wrap pb-section" aria-labelledby="keep-reading">
        <RailHead title="Keep reading" id="keep-reading">
          <TextLink href="/blogs/aathi-journal">
            All articles <Icon name="arrow" width={14} />
          </TextLink>
        </RailHead>
        <ul className="grid grid-cols-1 gap-x-[clamp(18px,2.4vw,36px)] gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-stagger>
          {related.map((r) => (
            <li key={r.handle}>
              <ArticleCard article={r} />
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  );
}
