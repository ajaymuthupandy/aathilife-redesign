import type { Metadata } from 'next';
import { home } from '@/content/copy';
import { categoryGroups, zodiacSigns } from '@/content/taxonomy';
import { categoryImage, getCatalog, getJournal, productCount, titleOf } from '@/lib/catalog/server';
import { sortProducts } from '@/lib/catalog/shared';
import { buildMetadata, JsonLd } from '@/lib/seo';
import { config } from '@/lib/config';
import { Hero } from '@/components/sections/home/Hero';
import { Intro } from '@/components/sections/home/Intro';
import { RudrakshaStory } from '@/components/sections/home/RudrakshaStory';
import { CollectionJourney } from '@/components/sections/home/CollectionJourney';
import { CatalogueSection } from '@/components/sections/home/CatalogueSection';
import { MaterialStory } from '@/components/sections/home/MaterialStory';
import { AathiSource } from '@/components/sections/home/AathiSource';
import { Testimonials } from '@/components/sections/home/Testimonials';
import { CampaignBanners, DivineCollections, FaqPreview, GokulPicks, JournalPreview, ShopByCategory, ZodiacGrid } from '@/components/sections/home/HomeExtras';
import { ProductRail } from '@/components/product/ProductRail';

export const metadata: Metadata = buildMetadata({
  title: 'Karungali Malas, Rudraksha & Spiritual Products | AathiLife',
  path: '/',
  image: '/assets/hero/founder.webp',
});

/** The live "Shop by Category" strip. */
const SHOP_BY = ['sabarimala-season-essentials', 'silver-925', 'panchaloha-impon', 'german-silver', 'copper', 'gold-plated', 'mala', 'bracelet', 'bangles', 'rings', 'anklets', 'pendant', 'special-mala'];

/** The live "Divine Collections" deity strip. */
const DIVINE = categoryGroups.find((g) => g.key === 'divine')?.items || [];

export default function HomePage() {
  const cat = getCatalog();
  const from = (h: string, n = 12) => (cat.collectionByHandle.get(h)?.p || []).map((i) => cat.products[i]).filter((p) => p.available).slice(0, n);
  const fresh = cat.products.filter((p) => p.available && p.image).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 12);
  const topMoving = cat.collectionByHandle.get('top-moving-products')?.p.map((i) => cat.products[i]) || cat.products;

  const journey = home.journey
    .filter((j) => productCount(j.handle))
    .map((j) => ({ handle: j.handle, label: j.label, title: titleOf(j.handle), count: productCount(j.handle), image: categoryImage(j.handle) }));

  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AathiLife',
    url: `${config.siteUrl}/`,
    potentialAction: { '@type': 'SearchAction', target: `${config.siteUrl}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
  };

  return (
    <>
      <JsonLd data={websiteLd} />
      <Hero />
      <Intro />
      <ShopByCategory items={SHOP_BY.filter(productCount).map((h) => ({ handle: h, title: titleOf(h), image: categoryImage(h) }))} />
      <DivineCollections items={DIVINE.filter(productCount).map((h) => ({ handle: h, title: titleOf(h), count: productCount(h), image: categoryImage(h) }))} />
      <ProductRail id="rail-top" eyebrow="Customer favourites" title="Top Moving Products" href="/collections/top-moving-products" products={from('top-moving-products')} tone="stone" />
      <ProductRail id="rail-karungali" eyebrow="Ebony wood · our flagship" title="Karungali Products" href="/collections/karungali" products={from('karungali')} />
      <RudrakshaStory />
      <ProductRail id="rail-rudraksham" eyebrow="Sacred beads" title="Rudraksham Products" href="/collections/rudraksham" products={from('rudraksham')} />
      <CollectionJourney items={journey} />
      <CatalogueSection
        chips={home.catalogueChips.filter((h) => h === 'all' || productCount(h)).map((h) => ({ handle: h, title: h === 'all' ? 'Top moving' : titleOf(h) }))}
        initial={sortProducts(topMoving, 'featured').slice(0, 8)}
        total={cat.products.length}
      />
      <MaterialStory />
      <CampaignBanners />
      <AathiSource />
      <ProductRail id="rail-new" eyebrow="New launches" title="Recently added sacred essentials" href="/collections/all?sort=newest" products={fresh} />
      <GokulPicks />
      <ZodiacGrid signs={zodiacSigns.map((h) => ({ handle: h, title: titleOf(h) }))} />
      <Testimonials />
      <JournalPreview articles={getJournal().articles.slice(0, 4)} />
      <FaqPreview />
    </>
  );
}
