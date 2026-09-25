import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getJournal } from '@/lib/catalog/server';
import { journalTags } from '@/lib/journal';
import { buildMetadata } from '@/lib/seo';
import { JournalIndex, tagLabel } from '@/components/content/JournalIndex';

type Props = { params: Promise<{ tag: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => journalTags().map((tag) => ({ tag }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  return buildMetadata({
    title: `Aathi Journal — ${tagLabel(tag)}`,
    description: 'Spiritual guides and product education from Aathi Life — Karungali, Rudraksha, Spatikam, gemstones, sacred mats and traditional wellness.',
    path: `/blogs/aathi-journal/tagged/${tag}`,
  });
}

export default async function TaggedPage({ params }: Props) {
  const { tag } = await params;
  const list = getJournal().articles.filter((a) => a.tags.includes(tag));
  if (!list.length) notFound();
  return <JournalIndex articles={list} tags={journalTags()} tag={tag} />;
}
