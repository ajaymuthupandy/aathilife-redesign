import { categoryGroups } from '@/content/taxonomy';
import { categoryImage, getCatalog, navCollections } from '@/lib/catalog/server';
import { buildMetadata } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { PageHero } from '@/components/ui/primitives';
import { CategoryDirectory } from '@/components/category/CategoryDirectory';

const description = 'Browse authentic spiritual products by sacred material, purpose, tradition, and everyday use — Karungali, Rudraksham, gemstones, silver, Panchaloha, idols, zodiac and more.';
export const metadata = buildMetadata({ title: 'Shop Categories', description, path: '/pages/shop-categories' });

export default function CategoriesPage() {
  const grouped = new Set(categoryGroups.flatMap((g) => g.items));
  // remaining store collections not in any group — nothing is left unreachable
  const others = getCatalog()
    .collections.filter((c) => !grouped.has(c.handle) && c.p.length && c.handle !== 'frontpage')
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((c) => ({ handle: c.handle, title: c.title, count: c.p.length, image: categoryImage(c.handle)?.src || null }));
  return (
    <Reveal>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Categories' }]} eyebrow="AathiLife Collections" title="Shop Categories" lead="Browse authentic spiritual products by sacred material, purpose, tradition, and everyday use." />
      <section className="wrap py-section-tight">
        <CategoryDirectory groups={categoryGroups} collections={navCollections()} others={others} />
      </section>
    </Reveal>
  );
}
