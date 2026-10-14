import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { categoryGroups, materialNotes } from '@/content/taxonomy';
import { categoryImage, getCatalog, productCount, titleOf } from '@/lib/catalog/server';
import { collectionProducts, sortProducts } from '@/lib/catalog/shared';
import { config } from '@/lib/config';
import { number } from '@/lib/format';
import { absolute, breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { ProductListing, StaticGrid } from '@/components/filters/ProductListing';
import { Img } from '@/components/ui/Img';
import { Breadcrumbs, chipClass, Eyebrow, leadClass } from '@/components/ui/primitives';

type Props = { params: Promise<{ handle: string }> };

/** Only /collections/all is prebuilt; the rest render on first request and stay cached until the next deploy. */
export const revalidate = false;
export function generateStaticParams() {
  return [{ handle: 'all' }];
}

const ALL_DESCRIPTION = 'The complete Aathi Life catalogue — Karungali, Rudraksha, gemstones, silver, Panchaloha, idols, mats and wellness essentials, energized after pooja.';

function load(handle: string) {
  const cat = getCatalog();
  const isAll = handle === 'all';
  const collection = cat.collectionByHandle.get(handle);
  if (!isAll && !collection) return null;
  const title = isAll ? 'All Products' : titleOf(handle);
  const description = (isAll ? ALL_DESCRIPTION : collection?.description) || materialNotes[handle] || `Shop ${title} at AathiLife — authentic spiritual products delivered after pooja.`;
  return { cat, isAll, title, description, products: collectionProducts(cat, handle) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const c = load(handle);
  if (!c) return {};
  return buildMetadata({ title: c.title, description: c.description, path: `/collections/${handle}`, image: c.isAll ? null : categoryImage(handle)?.src });
}

export default async function CollectionPage({ params }: Props) {
  const { handle } = await params;
  const c = load(handle);
  if (!c) notFound();
  const { isAll, title, description, products } = c;
  const group = categoryGroups.find((g) => g.items.includes(handle));
  const img = isAll ? null : categoryImage(handle);
  const initial = sortProducts(products, 'featured').slice(0, config.pageSize);
  const siblings = group ? group.items.filter((h) => h !== handle && productCount(h)) : [];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: absolute(`/collections/${handle}`),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 24).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(`/products/${p.handle}`), name: p.title })),
      },
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: isAll ? 'Products' : 'Collections', path: isAll ? '/collections/all' : '/pages/shop-categories' },
      ...(isAll ? [] : [{ name: title, path: `/collections/${handle}` }]),
    ]),
  ];

  return (
    <Reveal>
      <JsonLd data={jsonLd} />
      <header className="border-b border-line pt-[clamp(20px,3vw,40px)] pb-[clamp(32px,4.5vw,64px)]">
        <div className={`wrap grid grid-cols-1 items-end gap-12 ${img ? 'md:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.6fr)]' : ''}`}>
          <div className="flex max-w-[860px] flex-col gap-5.5">
            <Breadcrumbs
              className="mb-[clamp(8px,2vw,24px)]"
              items={[{ label: 'Home', href: '/' }, isAll ? { label: 'Products' } : { label: group?.label || 'Categories', href: '/pages/shop-categories' }, ...(isAll ? [] : [{ label: title }])]}
            />
            <Eyebrow>{isAll ? 'Aathi Life catalogue' : group?.label || 'Collection'}</Eyebrow>
            <h1 className="text-h1" data-reveal-text="now">
              {title}
            </h1>
            <p className={leadClass} data-reveal>
              {description}
            </p>
            <p className="m-0 text-sm font-medium tracking-[0.02em] text-ink-2" data-reveal>
              {number(products.length)} products · Energized after pooja · WhatsApp support all day
            </p>
          </div>
          {img && (
            <div data-reveal-image className="relative hidden aspect-[3/3.8] max-h-[460px] overflow-hidden rounded-arch bg-paper-2 md:block">
              <Img src={img.src} alt={`${title} collection`} fill sizes="30vw" priority />
            </div>
          )}
        </div>
      </header>

      <section className="wrap py-section-tight" aria-label={`${title} products`}>
        <Suspense fallback={<StaticGrid products={initial} className="mt-[106px]" />}>
          <ProductListing source={{ kind: 'collection', handle }} initial={initial} total={products.length} />
        </Suspense>
      </section>

      {siblings.length > 0 && group && (
        <nav className="wrap flex flex-col gap-4.5 pb-section" aria-label={`More in ${group.label}`}>
          <Eyebrow>More in {group.label}</Eyebrow>
          <div className="flex flex-wrap gap-2">
            {siblings.map((h) => (
              <Link key={h} className={chipClass()} href={`/collections/${h}`}>
                {titleOf(h)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </Reveal>
  );
}
