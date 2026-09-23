import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadJournal, useAsync } from '@/lib/catalog';
import { assets } from '@/lib/assets';
import { absolute, breadcrumbLd, useSeo } from '@/lib/seo';
import { clampText, formatDate } from '@/lib/format';
import { useReveals } from '@/animations/hooks';
import { Breadcrumbs, Loading } from '@/components/ui';
import { ArticleCard } from '@/sections/HomeExtras';
import { Icon } from '@/components/Icon';
import { Prose } from '@/components/Prose';
import { site, whatsappMessage } from '@/data/site';
import NotFound from './NotFound';

export default function ArticlePage() {
  const { article: handle } = useParams();
  const { data, loading } = useAsync(loadJournal, []);
  const ref = useRef<HTMLElement>(null);
  const a = data?.articles.find((x) => x.handle === handle);
  const img = a ? assets.blog[a.handle] : undefined;
  useReveals(ref, [handle, !!a]);
  useSeo(
    a
      ? {
          title: a.title,
          description: clampText(a.summary),
          path: `/blogs/aathi-journal/${a.handle}`,
          image: img?.src || a.image,
          type: 'article',
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: a.title,
              description: a.summary,
              datePublished: a.published,
              author: { '@type': 'Organization', name: a.author },
              publisher: { '@type': 'Organization', name: 'AathiLife' },
              image: a.image || undefined,
              mainEntityOfPage: absolute(`/blogs/aathi-journal/${a.handle}`),
            },
            breadcrumbLd([
              { name: 'Home', path: '/' },
              { name: 'Blogs', path: '/blogs/aathi-journal' },
              { name: a.title, path: `/blogs/aathi-journal/${a.handle}` },
            ]),
          ],
        }
      : null,
  );

  if (loading) return <Loading />;
  if (!a || !data) return <NotFound />;
  const idx = data.articles.indexOf(a);
  const related = [...data.articles.slice(idx + 1), ...data.articles.slice(0, idx)].slice(0, 3);

  return (
    <article ref={ref} className="article">
      <header className="container article__head">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blogs', to: '/blogs/aathi-journal' }, { label: a.title }]} />
        <p className="eyebrow eyebrow--line">
          Aathi Journal · {formatDate(a.published)} · {a.readMinutes} min read
        </p>
        <h1 className="h1" data-reveal-text="now">
          {a.title}
        </h1>
        <p className="lead" data-reveal>
          {a.summary}
        </p>
      </header>
      {img && (
        <div className="container article__media" data-reveal-image>
          <img src={img.src} width={img.w} height={img.h} alt="" />
        </div>
      )}
      <div className="container container--text article__body">
        <Prose html={a.content} />
        <div className="article__cta">
          <p>Have a question about this? Our team replies on WhatsApp all day.</p>
          <a className="btn btn--solid" href={whatsappMessage(`Hello AathiLife, I read "${a.title}" and have a question.`)} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" width={16} /> Ask {site.displayName}
          </a>
        </div>
      </div>
      <section className="section--tight container">
        <div className="rail__head">
          <h2 className="h3">Keep reading</h2>
          <Link to="/blogs/aathi-journal" className="link">
            All articles <Icon name="arrow" width={14} />
          </Link>
        </div>
        <ul className="journal-list journal-list--3" data-stagger>
          {related.map((r) => (
            <li key={r.handle}>
              <ArticleCard handle={r.handle} title={r.title} summary={r.summary} date={r.published} img={assets.blog[r.handle]} minutes={r.readMinutes} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
