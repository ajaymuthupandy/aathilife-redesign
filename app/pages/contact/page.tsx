import Link from 'next/link';
import { contact } from '@/content/copy';
import { site } from '@/content/site';
import { absolute, buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { ContactChannels } from '@/components/content/ContactChannels';
import { ContactForm } from '@/components/forms/ContactForm';
import { Icon } from '@/components/ui/Icon';
import { textLinkClass } from '@/components/ui/Button';
import { Eyebrow, leadClass, PageHero } from '@/components/ui/primitives';

export const metadata = buildMetadata({
  title: 'Contact AathiLife',
  description: 'Send AathiLife a message for product guidance, order support, delivery questions, returns, exchanges, or meaningful gifting help. Call, email or WhatsApp +91 88703 01518.',
  path: '/pages/contact',
});

export default function ContactPage() {
  return (
    <Reveal>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact AathiLife', url: absolute('/pages/contact') }} />
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} eyebrow={contact.eyebrow} title={contact.title} lead={contact.lead} />
      <section className="wrap pt-section-tight">
        <ContactChannels />
      </section>
      <section className="wrap grid items-start gap-[clamp(40px,6vw,100px)] pt-section-tight pb-section lg:grid-cols-[0.85fr_1.15fr] grid-cols-1">
        <div className="flex flex-col gap-5">
          <Eyebrow>Raise a support ticket</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            Send a message
          </h2>
          <p className={leadClass} data-reveal>
            For order questions, include your order number. For product guidance, tell us who the product is for — our team will help you choose.
          </p>
          <address className="flex flex-col gap-0.5 border-y border-line py-5.5 leading-[1.7] not-italic" data-reveal>
            <strong className="font-display text-[1.4rem] font-semibold">Aathi Life</strong>
            {site.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
            <a href={site.mapQuery} target="_blank" rel="noopener noreferrer" className={textLinkClass('mt-3 self-start')}>
              Open in Google Maps <Icon name="external" width={14} />
            </a>
          </address>
          <p className="text-sm text-ink-2 [&_a]:font-semibold [&_a]:underline" data-reveal>
            Looking for quick answers? Visit <Link href="/pages/faqs">FAQs</Link> or <Link href="/pages/support">Support</Link>.
          </p>
        </div>
        <div data-reveal>
          <ContactForm />
        </div>
      </section>
    </Reveal>
  );
}
