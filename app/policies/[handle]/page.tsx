import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPolicies } from '@/lib/catalog/server';
import { plain } from '@/lib/format';
import { buildMetadata } from '@/lib/seo';
import { PolicyView } from '@/components/content/PolicyView';

type Props = { params: Promise<{ handle: string }> };

/** Shopify legal pages (/policies/*). */
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys(getPolicies())
    .filter((k) => !k.startsWith('page:'))
    .map((handle) => ({ handle }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = getPolicies()[handle];
  return p ? buildMetadata({ title: p.title, description: plain(p.body), path: `/policies/${handle}` }) : {};
}

export default async function PolicyPage({ params }: Props) {
  const { handle } = await params;
  const policy = getPolicies()[handle];
  if (!policy) notFound();
  return <PolicyView policy={policy} path={`/policies/${handle}`} />;
}
