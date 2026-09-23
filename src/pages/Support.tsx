import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { support } from '@/data/content';
import { site } from '@/data/site';
import { useSeo } from '@/lib/seo';
import { useReveals } from '@/animations/hooks';
import { PageHero } from '@/components/ui';
import { ContactForm } from '@/components/ContactForm';
import { Accordion } from '@/components/Accordion';
import { Icon } from '@/components/Icon';

export default function SupportPage() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useSeo({
    title: 'Support — orders, delivery, returns & product guidance',
    description: 'AathiLife support helps with product selection, order questions, delivery updates, returns, exchanges, and care guidance. Phone 9 AM–6 PM, WhatsApp all day.',
    path: '/pages/support',
    jsonLd: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: support.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Support' }]} eyebrow={support.eyebrow} title={support.title} lead={support.lead}>
        <div className="auth__actions" data-reveal>
          <a href={site.whatsapp} className="btn btn--solid" target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" width={16} /> WhatsApp support
          </a>
          <a href={`mailto:${site.email}`} className="btn">
            <Icon name="mail" width={16} /> {site.email}
          </a>
        </div>
      </PageHero>

      <section className="container section--tight">
        <p className="eyebrow eyebrow--line">Start here</p>
        <h2 className="h3" style={{ margin: '14px 0 32px' }}>
          What do you need help with?
        </h2>
        <ul className="topics" data-stagger>
          {support.topics.map((t) => (
            <li key={t.title}>
              <Link to={t.to} className="topic">
                <span className="topic__title">{t.title}</span>
                <span className="topic__body">{t.body}</span>
                <Icon name="arrow" width={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section--tight support-split">
        <div>
          <p className="eyebrow eyebrow--line">Send a message</p>
          <h2 className="h2" data-reveal-text>
            Tell us how we can help
          </h2>
          <p className="lead" data-reveal>
            Include your order number when your question is about an existing purchase.
          </p>
          <div data-reveal>
            <ContactForm topics={support.formTopics} withOrder />
          </div>
        </div>
        <aside className="hours" data-reveal>
          <p className="eyebrow">Support hours</p>
          <h3 className="h3">We are here to help</h3>
          <dl>
            <dt>Phone support</dt>
            <dd>{site.hours.phone}</dd>
            <dt>WhatsApp</dt>
            <dd>{site.hours.whatsapp}</dd>
            <dt>Response time</dt>
            <dd>{site.hours.response}</dd>
          </dl>
          <a href={site.phoneHref} className="btn btn--light btn--block">
            <Icon name="phone" width={16} /> Call {site.phone}
          </a>
          <p className="hours__addr">
            <strong>Aathi Life — Visit or write to us</strong>
            <br />
            {site.addressOneLine}
          </p>
        </aside>
      </section>

      <section className="container section--tight">
        <p className="eyebrow eyebrow--line">Common questions</p>
        <h2 className="h3" style={{ margin: '14px 0 28px' }}>
          Helpful answers
        </h2>
        <Accordion items={support.faqs.map((f) => ({ title: f.q, content: <p>{f.a}</p> }))} />
        <p style={{ marginTop: 28 }}>
          <Link to="/pages/faqs" className="link">
            View all FAQs <Icon name="arrow" width={14} />
          </Link>
        </p>
      </section>
    </div>
  );
}
