'use client';
import { useRef, useState, type FormEvent } from 'react';
import { contactEndpoint } from '@/lib/commerce/shopify';
import { whatsappMessage } from '@/content/site';
import { cn } from '@/lib/cn';
import { Arrow, Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { focusFirstError, validators, type Errors } from './validation';

type Values = { name: string; email: string; phone: string; order: string; topic: string; body: string };

function validate(v: Values): Errors {
  const errors: Errors = {};
  const checks: [keyof Values, string | null][] = [
    ['name', validators.required(v.name, 'Name')],
    ['email', validators.email(v.email)],
    ['phone', validators.phone(v.phone)],
    ['body', validators.message(v.body)],
  ];
  for (const [k, e] of checks) if (e) errors[k] = e;
  return errors;
}

/**
 * Contact / support form. Submits to the store's native Shopify contact form
 * (form_type=contact → delivered to support@aathilife.com; Shopify may show a
 * spam check in the new tab before confirming). Customers can also send the
 * same message instantly on WhatsApp.
 */
export function ContactForm({ topics, withOrder }: { topics?: readonly string[]; withOrder?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sent' | 'whatsapp'>('idle');

  const values = (): Values => {
    const d = new FormData(form.current!);
    const g = (k: string) => String(d.get(k) || '');
    return { name: g('contact[name]'), email: g('contact[email]'), phone: g('contact[phone]'), order: g('contact[Order number]'), topic: g('contact[Topic]'), body: g('contact[body]') };
  };

  const check = (whatsapp = false) => {
    const v = values();
    const errs = validate(v);
    // WhatsApp needs no email address
    if (whatsapp) delete errs.email;
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(form.current!, errs);
      return null;
    }
    return v;
  };

  const onSubmit = (e: FormEvent) => {
    if (!check()) {
      e.preventDefault();
      setStatus('idle');
      return;
    }
    setStatus('sent');
  };

  const viaWhatsApp = () => {
    const v = check(true);
    if (!v) return;
    const lines = ['Hello AathiLife,', v.body, '', `Name: ${v.name}`, v.topic ? `Topic: ${v.topic}` : '', v.order ? `Order: ${v.order}` : ''].filter((x) => x !== '');
    window.open(whatsappMessage(lines.join('\n')), '_blank', 'noopener');
    setStatus('whatsapp');
  };

  const clearError = (key: string) => {
    if (!errors[key]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };
  const aria = (key: string) => ({ 'data-field': key, 'aria-invalid': !!errors[key] || undefined, 'aria-describedby': errors[key] ? `cf-${key}-error` : undefined, onInput: () => clearError(key) });

  return (
    <form ref={form} className="flex flex-col gap-5.5" action={contactEndpoint} method="post" acceptCharset="UTF-8" target="_blank" noValidate onSubmit={onSubmit}>
      <input type="hidden" name="form_type" value="contact" />
      <input type="hidden" name="utf8" value="✓" />
      <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
        <Field label="Name" htmlFor="cf-name" error={errors.name}>
          <Input id="cf-name" name="contact[name]" autoComplete="name" required {...aria('name')} />
        </Field>
        <Field label="Email" htmlFor="cf-email" error={errors.email}>
          <Input id="cf-email" type="email" name="contact[email]" autoComplete="email" required {...aria('email')} />
        </Field>
        <Field label="Phone (optional)" htmlFor="cf-phone" error={errors.phone}>
          <Input id="cf-phone" type="tel" name="contact[phone]" autoComplete="tel" inputMode="tel" {...aria('phone')} />
        </Field>
        {withOrder && (
          <Field label="Order number (optional)" htmlFor="cf-order">
            <Input id="cf-order" name="contact[Order number]" placeholder="#1001" />
          </Field>
        )}
        {topics && (
          <Field label="Support topic" htmlFor="cf-topic" className="sm:col-span-2">
            <Select id="cf-topic" name="contact[Topic]" defaultValue={topics[0]}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="Message" htmlFor="cf-body" error={errors.body} className="sm:col-span-2">
          <Textarea
            id="cf-body"
            name="contact[body]"
            required
            placeholder={withOrder ? 'Include your order number when your question is about an existing purchase.' : 'How can we help?'}
            {...aria('body')}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" variant="solid">
          Send message <Arrow />
        </Button>
        <Button onClick={viaWhatsApp}>
          <Icon name="whatsapp" width={16} /> Send on WhatsApp
        </Button>
      </div>
      <p role="status" className={cn('text-sm', status === 'idle' ? 'text-muted' : 'rounded-card bg-paper-2 px-4 py-3 font-medium text-success')}>
        {status === 'sent'
          ? 'Thank you — your message is on its way to the AathiLife team (confirm in the new tab if asked). We reply within one business day.'
          : status === 'whatsapp'
            ? 'WhatsApp opened with your message — press send there to reach our team.'
            : 'Messages go directly to support@aathilife.com. We reply within one business day.'}
      </p>
    </form>
  );
}
