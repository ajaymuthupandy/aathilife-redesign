import Link from 'next/link';
import faqs from '@/content/faqs.json';
import type { FaqGroup } from '@/lib/types';
import { buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { FaqBrowser } from '@/components/content/FaqBrowser';
import { PageHero } from '@/components/ui/primitives';

const groups = faqs as FaqGroup[];

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions — Karungali, Rudraksha, orders & delivery',
  description: 'Explore product guidance, traditional practices, delivery and order support from AathiLife — Karungali, Rudraksha, Tulsi, authenticity, care, shipping, COD and returns.',
  path: '/pages/faqs',
});

export default function FaqsPage() {
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: groups.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <Reveal>
      <JsonLd data={ld} />
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'FAQs' }]}
        eyebrow="Guidance"
        title="Frequently Asked Questions"
        lead={
          <>
            Explore product guidance, traditional practices, delivery and order support. Need a hand?{' '}
            <Link href="/pages/contact" className="font-semibold text-ink underline underline-offset-3">
              Talk to our team
            </Link>
            .
          </>
        }
      />
      <section className="wrap pt-section-tight">
        <FaqBrowser groups={groups} />
      </section>
    </Reveal>
  );
}
