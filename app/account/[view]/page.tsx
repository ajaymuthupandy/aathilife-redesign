import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { AccountPage, ACCOUNT_TITLES, type AccountRoute } from '@/components/account/AccountPage';

const VIEWS = ['login', 'register', 'orders', 'profile', 'addresses'] as const satisfies AccountRoute[];
type Props = { params: Promise<{ view: string }> };
const isView = (v: string): v is (typeof VIEWS)[number] => (VIEWS as readonly string[]).includes(v);

export const dynamicParams = false;
export const generateStaticParams = () => VIEWS.map((view) => ({ view }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view } = await params;
  return isView(view) ? buildMetadata({ title: ACCOUNT_TITLES[view], path: `/account/${view}`, noindex: true }) : {};
}

export default async function Page({ params }: Props) {
  const { view } = await params;
  if (!isView(view)) notFound();
  return <AccountPage view={view} />;
}
