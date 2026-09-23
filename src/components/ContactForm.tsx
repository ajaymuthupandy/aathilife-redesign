import { useRef, useState } from 'react';
import { contactEndpoint } from '@/lib/commerce/shopify';
import { whatsappMessage } from '@/data/site';
import { Icon } from './Icon';

/**
 * Contact / support form. Submits to the store's native Shopify contact form
 * (form_type=contact → delivered to the store's support inbox; Shopify may
 * show a spam-check before confirming). Customers can also send the same
 * message instantly on WhatsApp.
 */
export function ContactForm({ topics, withOrder }: { topics?: readonly string[]; withOrder?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [sent, setSent] = useState(false);

  const viaWhatsApp = () => {
    const f = form.current;
    if (!f) return;
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const lines = [
      'Hello AathiLife,',
      d.get('contact[body]'),
      '',
      `Name: ${d.get('contact[name]')}`,
      d.get('contact[Topic]') ? `Topic: ${d.get('contact[Topic]')}` : '',
      d.get('contact[Order number]') ? `Order: ${d.get('contact[Order number]')}` : '',
    ].filter((x) => x !== '');
    window.open(whatsappMessage(lines.join('\n')), '_blank', 'noopener');
  };

  return (
    <form ref={form} className="contact-form" action={contactEndpoint} method="post" acceptCharset="UTF-8" target="_blank" onSubmit={() => setSent(true)}>
      <input type="hidden" name="form_type" value="contact" />
      <input type="hidden" name="utf8" value="✓" />
      <div className="form-grid">
        <div className="field">
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" className="input" name="contact[name]" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" className="input" type="email" name="contact[email]" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="cf-phone">Phone</label>
          <input id="cf-phone" className="input" type="tel" name="contact[phone]" autoComplete="tel" inputMode="tel" />
        </div>
        {withOrder ? (
          <div className="field">
            <label htmlFor="cf-order">Order number</label>
            <input id="cf-order" className="input" name="contact[Order number]" placeholder="#1001" />
          </div>
        ) : (
          <div className="field" />
        )}
        {topics && (
          <div className="field span-2">
            <label htmlFor="cf-topic">Support topic</label>
            <select id="cf-topic" className="select" name="contact[Topic]" defaultValue={topics[0]}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        )}
        <div className="field span-2">
          <label htmlFor="cf-body">Message</label>
          <textarea id="cf-body" className="textarea" name="contact[body]" required placeholder={withOrder ? 'Include your order number when your question is about an existing purchase.' : 'How can we help?'} />
        </div>
      </div>
      <div className="contact-form__actions">
        <button type="submit" className="btn btn--solid">
          Send message <Icon name="arrow" width={16} className="arrow" />
        </button>
        <button type="button" className="btn" onClick={viaWhatsApp}>
          <Icon name="whatsapp" width={16} /> Send on WhatsApp
        </button>
      </div>
      <p className="small muted" role="status">
        {sent ? 'Thank you — your message was sent to the AathiLife team in a new tab. We reply within one business day.' : 'Messages go directly to support@aathilife.com. We reply within one business day.'}
      </p>
    </form>
  );
}
