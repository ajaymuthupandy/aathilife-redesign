import Link from 'next/link';
import { support } from '@/content/copy';
import { site } from '@/content/site';
import { buildMetadata, JsonLd } from '@/lib/seo';
import { Reveal } from '@/components/animations/Reveal';
import { ContactForm } from '@/components/forms/ContactForm';
import { Accordion } from '@/components/ui/Accordion';
import { Icon } from '@/components/ui/Icon';
import { buttonClass, TextLink } from '@/components/ui/Button';
import { Eyebrow, leadClass, PageHero } from '@/components/ui/primitives';

export const metadata = buildMetadata({
  title: 'Support — orders, delivery, returns & product guidance',
  description: 'AathiLife support helps with product selection, order questions, delivery updates, returns, exchanges, and care guidance. Phone 9 AM–6 PM, WhatsApp all day.',
  path: '/pages/support',
});

export default function SupportPage() {
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: support.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <Reveal>
      <JsonLd data={faqLd} />
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Support' }]} eyebrow={support.eyebrow} title={support.title} lead={support.lead}>
        <div className="flex flex-wrap gap-2.5" data-reveal>
          <a href={site.whatsapp} className={buttonClass({ variant: 'solid' })} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" width={16} /> WhatsApp support
          </a>
          <a href={`mailto:${site.email}`} className={buttonClass()}>
            <Icon name="mail" width={16} /> {site.email}
          </a>
        </div>
      </PageHero>

      <section className="wrap pt-section-tight" aria-labelledby="topics-title">
        <Eyebrow>Start here</Eyebrow>
        <h2 id="topics-title" className="mt-3.5 mb-8 text-h3">
          What do you need help with?
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" data-stagger>
          {support.topics.map((t) => (
            <li key={t.title}>
              <Link href={t.href} className="group relative flex h-full flex-col gap-1.5 rounded-panel bg-paper-2 px-6.5 pt-6.5 pb-14 transition-colors duration-400 hover:bg-forest hover:text-on-dark">
                <span className="font-display text-[1.55rem] leading-[1.1] font-semibold">{t.title}</span>
                <span className="text-sm text-ink-2 group-hover:text-on-dark-muted">{t.body}</span>
                <Icon name="arrow" width={18} className="absolute bottom-5.5 left-6.5 transition-transform duration-400 ease-silk group-hover:translate-x-1.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap grid items-start gap-[clamp(40px,6vw,100px)] py-section-tight lg:grid-cols-[1.2fr_0.8fr] grid-cols-1">
        <div className="flex flex-col gap-5">
          <Eyebrow>Send a message</Eyebrow>
          <h2 className="text-h2" data-reveal-text>
            Tell us how we can help
          </h2>
          <p className={leadClass} data-reveal>
            Include your order number when your question is about an existing purchase.
          </p>
          <div data-reveal>
            <ContactForm topics={support.formTopics} withOrder />
          </div>
        </div>
        <aside className="on-dark flex flex-col gap-4 rounded-panel bg-forest p-8 text-on-dark lg:sticky lg:top-[calc(var(--spacing-header)+20px)]" data-reveal>
          <Eyebrow>Support hours</Eyebrow>
          <h3 className="text-h3">We are here to help</h3>
          <dl className="my-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 text-sm">
            <dt className="text-on-dark-muted">Phone support</dt>
            <dd className="m-0 text-right font-medium">{site.hours.phone}</dd>
            <dt className="text-on-dark-muted">WhatsApp</dt>
            <dd className="m-0 text-right font-medium">{site.hours.whatsapp}</dd>
            <dt className="text-on-dark-muted">Response time</dt>
            <dd className="m-0 text-right font-medium">{site.hours.response}</dd>
          </dl>
          <a href={site.phoneHref} className={buttonClass({ variant: 'light', block: true })}>
            <Icon name="phone" width={16} /> Call {site.phone}
          </a>
          <p className="m-0 text-sm leading-[1.7] text-on-dark-muted">
            <strong className="font-semibold text-on-dark">Aathi Life — Visit or write to us</strong>
            <br />
            {site.addressOneLine}
          </p>
        </aside>
      </section>

      <section className="wrap pt-section-tight pb-section" aria-labelledby="support-faq">
        <Eyebrow>Common questions</Eyebrow>
        <h2 id="support-faq" className="mt-3.5 mb-7 text-h3">
          Helpful answers
        </h2>
        <Accordion items={support.faqs.map((f) => ({ title: f.q, content: <p>{f.a}</p> }))} />
        <p className="mt-7">
          <TextLink href="/pages/faqs">
            View all FAQs <Icon name="arrow" width={14} />
          </TextLink>
        </p>
      </section>
    </Reveal>
  );
}
