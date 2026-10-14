import type { Metadata } from 'next';
import { ProductPage, productMetadata } from '@/components/product/ProductPage';

type Props = { params: Promise<{ handle: string }> };

/**
 * Rendered on first request, then cached until the next deploy. Prerendering
 * all ~1,200 products at build put ~8,000 files in every deployment; unknown
 * handles still 404 via notFound() in ProductPage.
 */
export const revalidate = false;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return productMetadata((await params).handle);
}

export default async function Page({ params }: Props) {
  return <ProductPage handle={(await params).handle} />;
}
