import { useMemo } from 'react';
import { useCatalog } from '@/lib/catalog';
import { useSeo } from '@/lib/seo';
import { Hero } from '@/sections/Hero';
import { Intro } from '@/sections/Intro';
import { RudrakshaStory } from '@/sections/RudrakshaStory';
import { CollectionJourney } from '@/sections/CollectionJourney';
import { MaterialStory } from '@/sections/MaterialStory';
import { ParallaxStatement } from '@/sections/ParallaxStatement';
import { CatalogueSection } from '@/sections/CatalogueSection';
import { ProductRail } from '@/sections/ProductRail';
import { CampaignBanners, FaqPreview, GokulPicks, JournalPreview, ShopByCategory, Testimonials, ZodiacGrid } from '@/sections/HomeExtras';

export default function HomePage() {
  const { catalog } = useCatalog();
  useSeo({
    title: 'Karungali Malas, Rudraksha & Spiritual Products | AathiLife',
    description: 'Shop Karungali malas, Rudraksha, gemstone bracelets and spiritual essentials at AathiLife. Explore sizes, materials and designs for prayer and everyday wear.',
    path: '/',
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'AathiLife', url: 'https://aathilife.com/', potentialAction: { '@type': 'SearchAction', target: 'https://aathilife.com/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
  });

  const rails = useMemo(() => {
    if (!catalog) return { top: null, fresh: null, rudraksha: null };
    const from = (h: string, n = 12) => (catalog.collectionByHandle.get(h)?.p || []).map((i) => catalog.products[i]).filter((p) => p.available).slice(0, n);
    const fresh = [...catalog.products].filter((p) => p.available && p.image).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 12);
    return { top: from('top-moving-products'), rudraksha: from('rudraksham'), fresh };
  }, [catalog]);

  return (
    <>
      <Hero />
      <Intro />
      <ShopByCategory />
      <ProductRail eyebrow="Customer favourites" title="Top Moving Products" to="/collections/top-moving-products" products={rails.top} tone="stone" />
      <RudrakshaStory />
      <ProductRail eyebrow="Sacred beads" title="Rudraksham Products" to="/collections/rudraksham" products={rails.rudraksha} />
      <CollectionJourney />
      <CatalogueSection />
      <MaterialStory />
      <CampaignBanners />
      <ParallaxStatement />
      <ProductRail eyebrow="New launches" title="Recently added sacred essentials" to="/collections/all?sort=newest" products={rails.fresh} />
      <GokulPicks />
      <ZodiacGrid />
      <Testimonials />
      <JournalPreview />
      <FaqPreview />
    </>
  );
}
