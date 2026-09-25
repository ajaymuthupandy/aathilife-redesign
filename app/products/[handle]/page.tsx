import type { Metadata } from 'next';
import { getCatalog } from '@/lib/catalog/server';
import { ProductPage, productMetadata } from '@/components/product/ProductPage';

type Props = { params: Promise<{ handle: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getCatalog().products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return productMetadata((await params).handle);
}

export default async function Page({ params }: Props) {
  return <ProductPage handle={(await params).handle} />;
}
