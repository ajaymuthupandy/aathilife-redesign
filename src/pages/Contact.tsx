import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { contact } from '@/data/content';
import { site } from '@/data/site';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero } from '@/components/ui';
import { ContactForm } from '@/components/ContactForm';
import { Icon, type IconName } from '@/components/Icon';

export function ContactChannels() {
  const channels: { icon: IconName; title: string; value: string; href: string; note: string; external?: boolean }[] = [
    { icon: 'phone', title: 'Call us', value: site.phone, href: site.phoneHref, note: site.hours.phone },
    { icon: 'mail', title: 'Email us', value: site.email, href: `mailto:${site.email}`, note: site.hours.email },
    { icon: 'whatsapp', title: 'WhatsApp', value: site.whatsappLabel, href: site.whatsapp, note: site.hours.whatsapp, external: true },
    { icon: 'pin', title: 'Visit us', value: site.address.slice(0, 3).join(', '), href: site.mapQuery, note: 'Tamil Nadu, India', external: true },
  ];
  return (
    <ul className="channels" data-stagger>
      {channels.map((c) => (
        <li key={c.title}>
          <a href={c.href} className="channel" {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            <Icon name={c.icon} width={24} />
            <span className="channel__title">{c.title}</span>
            <span className="channel__value">{c.value}</span>
            <span className="channel__note">{c.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ContactPage() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useSeo({
    title: 'Contact AathiLife',
    description: 'Send AathiLife a message for product guidance, order support, delivery questions, returns, exchanges, or meaningful gifting help. Call, email or WhatsApp +91 88703 01518.',
    path: '/pages/contact',
    jsonLd: { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact AathiLife', url: 'https://aathilife.com/pages/contact' },
  });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} eyebrow={contact.eyebrow} title={contact.title} lead={contact.lead} />
      <section className="container section--tight">
        <ContactChannels />
      </section>
      <section className="container section--tight contact-split">
        <div>
          <p className="eyebrow eyebrow--line">Raise a support ticket</p>
          <h2 className="h2" data-reveal-text>
            Send a message
          </h2>
          <p className="lead" data-reveal>
            For order questions, include your order number. For product guidance, tell us who the product is for — our team will help you choose.
          </p>
          <address className="contact-address" data-reveal>
            <strong>Aathi Life</strong>
            {site.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
            <a href={site.mapQuery} target="_blank" rel="noopener noreferrer" className="link">
              Open in Google Maps <Icon name="external" width={14} />
            </a>
          </address>
          <p className="small muted" data-reveal>
            Looking for quick answers? Visit <Link to="/pages/faqs">FAQs</Link> or <Link to="/pages/support">Support</Link>.
          </p>
        </div>
        <div data-reveal>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
