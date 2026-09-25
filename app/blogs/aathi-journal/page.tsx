import { assets } from '@/lib/assets';
import { getJournal } from '@/lib/catalog/server';
import { journalTags } from '@/lib/journal';
import { absolute, buildMetadata, JsonLd } from '@/lib/seo';
import { JournalIndex } from '@/components/content/JournalIndex';

const articles = () => getJournal().articles;

export const metadata = buildMetadata({
  title: 'Aathi Journal — Spiritual guides and product education',
  description: 'Spiritual guides and product education from Aathi Life — Karungali, Rudraksha, Spatikam, gemstones, sacred mats and traditional wellness.',
  path: '/blogs/aathi-journal',
  image: assets.blog[articles()[0]?.handle]?.src,
});

export default function JournalPage() {
  const list = articles();
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Aathi Journal',
    url: absolute('/blogs/aathi-journal'),
    blogPost: list.slice(0, 10).map((a) => ({ '@type': 'BlogPosting', headline: a.title, datePublished: a.published, url: absolute(`/blogs/aathi-journal/${a.handle}`) })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <JournalIndex articles={list} tags={journalTags()} />
    </>
  );
}
