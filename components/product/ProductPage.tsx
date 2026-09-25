import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProduct, productContext } from '@/lib/catalog/server';
import { clampText, plain } from '@/lib/format';
import { absolute, breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { Breadcrumbs, Eyebrow } from '@/components/ui/primitives';
import { Prose } from '@/components/ui/Prose';
import { TrustList } from '@/components/content/TrustList';
import { ProductRail } from './ProductRail';
import { ProductView } from './ProductView';

const fallbackDescription = (title: string) => `${title} from AathiLife — authentic spiritual products delivered after pooja.`;

/** Shared by /products/[handle] and /collections/[handle]/products/[product] (canonical: /products/…). */
export function productMetadata(handle: string): Metadata {
  const p = getProduct(handle);
  if (!p) return {};
  return buildMetadata({ title: p.title, description: plain(p.body) || fallbackDescription(p.title), path: `/products/${p.handle}`, image: p.images[0]?.src });
}

export function ProductPage({ handle }: { handle: string }) {
  const product = getProduct(handle);
  if (!product) notFound();
  const { parent, related, categories } = productContext(handle);
  const path = `/products/${product.handle}`;
  const desc = plain(product.body);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: clampText(desc || fallbackDescription(product.title), 5000),
      image: product.images.slice(0, 6).map((i) => i.src),
      sku: product.variants[0].sku || String(product.variants[0].id),
      brand: { '@type': 'Brand', name: 'AathiLife' },
      url: absolute(path),
      offers: product.variants.map((v) => ({
        '@type': 'Offer',
        sku: v.sku || String(v.id),
        name: v.title === 'Default Title' ? product.title : `${product.title} – ${v.title}`,
        price: v.price.toFixed(2),
        priceCurrency: 'INR',
        availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        url: absolute(`${path}?variant=${v.id}`),
        seller: { '@type': 'Organization', name: 'AathiLife' },
      })),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      parent ? { name: parent.title, path: `/collections/${parent.handle}` } : { name: 'Products', path: '/collections/all' },
      { name: product.title, path },
    ]),
  ];

  return (
    <div className="pt-[clamp(20px,3vw,36px)] pb-[72px] lg:pb-0">
      <JsonLd data={jsonLd} />
      <div className="wrap">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, parent ? { label: parent.title, href: `/collections/${parent.handle}` } : { label: 'Products', href: '/collections/all' }, { label: product.title }]} />
        <ProductView
          product={product}
          parent={parent}
          categories={categories}
          description={product.body ? <Prose html={product.body} /> : <p>Details for this product are being updated. Please WhatsApp us for guidance.</p>}
        />
      </div>

      <Reveal as="section" aria-labelledby="pdp-trust" className="mt-section bg-paper-2 py-section-tight">
        <div className="wrap">
          <Eyebrow>Before you buy</Eyebrow>
          <h2 id="pdp-trust" className="mt-3.5 text-h3">
            Guidance for a meaningful purchase
          </h2>
          <TrustList className="mt-9" />
        </div>
      </Reveal>

      <ProductRail id="pdp-related" eyebrow="You may also like" title="Related products" href={parent ? `/collections/${parent.handle}` : undefined} products={related} />
    </div>
  );
}
