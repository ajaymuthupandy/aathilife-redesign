import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPolicies } from '@/lib/catalog/server';
import { plain } from '@/lib/format';
import { buildMetadata } from '@/lib/seo';
import { PolicyView } from '@/components/content/PolicyView';

type Props = { params: Promise<{ handle: string }> };

/**
 * Rich footer policy pages (/pages/privacy-policy, /pages/terms-conditions,
 * /pages/refund-policy). Named content pages (about, contact, …) have their
 * own routes, which take precedence over this dynamic segment.
 */
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys(getPolicies())
    .filter((k) => k.startsWith('page:'))
    .map((k) => ({ handle: k.slice(5) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = getPolicies()[`page:${handle}`];
  return p ? buildMetadata({ title: p.title, description: plain(p.body), path: `/pages/${handle}` }) : {};
}

export default async function PolicyPage({ params }: Props) {
  const { handle } = await params;
  const policy = getPolicies()[`page:${handle}`];
  if (!policy) notFound();
  return <PolicyView policy={policy} path={`/pages/${handle}`} />;
}
