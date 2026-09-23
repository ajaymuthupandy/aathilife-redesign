import { useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collectionProducts, useCatalog } from '@/lib/catalog';
import { categoryImage, collectionTitle } from '@/lib/assets';
import { categoryGroups, materialNotes } from '@/data/taxonomy';
import { breadcrumbLd, absolute, useSeo } from '@/lib/seo';
import { clampText } from '@/lib/format';
import { useReveals } from '@/animations/hooks';
import { Breadcrumbs, Loading } from '@/components/ui';
import { ProductListing } from '@/components/ProductListing';
import { Img } from '@/components/Img';
import NotFound from './NotFound';

export default function CollectionPage() {
  const { handle = 'all' } = useParams();
  const { catalog, error } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const collection = catalog?.collectionByHandle.get(handle);
  const isAll = handle === 'all';
  const products = useMemo(() => (catalog ? collectionProducts(catalog, handle) : []), [catalog, handle]);
  const title = isAll ? 'All Products' : collectionTitle(handle, catalog);
  const description =
    (isAll ? 'The complete Aathi Life catalogue — Karungali, Rudraksha, gemstones, silver, Panchaloha, idols, mats and wellness essentials, energized after pooja.' : collection?.description) ||
    materialNotes[handle] ||
    `Shop ${title} at AathiLife — authentic spiritual products delivered after pooja.`;
  const group = categoryGroups.find((g) => g.items.includes(handle));
  const img = !isAll ? categoryImage(handle, catalog) : null;
  useReveals(ref, [handle, !!catalog]);

  useSeo(
    catalog && (isAll || collection)
      ? {
          title: `${title}`,
          description: clampText(description),
          path: `/collections/${handle}`,
          image: img?.src,
          jsonLd: [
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
          ],
        }
      : null,
  );

  if (error) return <div className="container section">Could not load the catalogue. Please refresh.</div>;
  if (!catalog) return <Loading label="Loading collection" />;
  if (!isAll && !collection) return <NotFound />;

  return (
    <div ref={ref} className="collection">
      <header className={`coll-hero ${img ? 'coll-hero--img' : ''}`}>
        <div className="container coll-hero__grid">
          <div className="coll-hero__text">
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                isAll ? { label: 'Products' } : { label: group?.label || 'Categories', to: '/pages/shop-categories' },
                ...(isAll ? [] : [{ label: title }]),
              ]}
            />
            <p className="eyebrow eyebrow--line">{isAll ? 'Aathi Life catalogue' : group?.label || 'Collection'}</p>
            <h1 className="h1" data-reveal-text="now">
              {title}
            </h1>
            <p className="lead" data-reveal>
              {description}
            </p>
            <p className="coll-hero__count small muted" data-reveal>
              {products.length.toLocaleString('en-IN')} products · Energized after pooja · WhatsApp support all day
            </p>
          </div>
          {img && (
            <div className="coll-hero__media arch" data-reveal-image>
              <Img src={img.src} w={img.w} h={img.h} alt={`${title} collection`} sizes="(max-width: 900px) 60vw, 30vw" max={900} priority />
            </div>
          )}
        </div>
      </header>
      <section className="container section--tight">
        <ProductListing key={handle} catalog={catalog} products={products} current={handle} />
      </section>
      {group && (
        <nav className="container coll-siblings" aria-label={`More in ${group.label}`}>
          <p className="eyebrow eyebrow--line">More in {group.label}</p>
          <div className="chips">
            {group.items
              .filter((h) => h !== handle && catalog.collectionByHandle.get(h)?.p.length)
              .map((h) => (
                <Link key={h} className="chip" to={`/collections/${h}`}>
                  {collectionTitle(h, catalog)}
                </Link>
              ))}
          </div>
        </nav>
      )}
    </div>
  );
}
