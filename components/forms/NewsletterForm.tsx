'use client';
import { useState, type FormEvent } from 'react';
import { contactEndpoint } from '@/lib/commerce/shopify';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { validators } from './validation';

/** Newsletter sign-up — posts to the store's native Shopify customer form (opens in a new tab for its spam check). */
export function NewsletterForm() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const email = String(new FormData(e.currentTarget).get('contact[email]') || '');
    const err = validators.email(email);
    setError(err);
    if (err) {
      e.preventDefault();
      e.currentTarget.querySelector<HTMLInputElement>('input[type=email]')?.focus();
      return;
    }
    setDone(true);
  };

  return (
    <form className="w-full" action={contactEndpoint} method="post" target="_blank" acceptCharset="UTF-8" noValidate onSubmit={onSubmit}>
      <input type="hidden" name="form_type" value="customer" />
      <input type="hidden" name="utf8" value="✓" />
      <input type="hidden" name="contact[tags]" value="newsletter" />
      <div className="flex w-full gap-2">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          name="contact[email]"
          placeholder="Email address"
          autoComplete="email"
          aria-invalid={!!error || undefined}
          aria-describedby="footer-email-status"
          onChange={() => error && setError(null)}
          className={cn(
            'min-h-12 min-w-0 flex-1 rounded-sm border border-line-light bg-white/5 px-4 text-[0.9375rem] text-on-dark placeholder:text-on-dark-muted',
            'focus:border-gold-soft focus:bg-white/10 focus:outline-none aria-invalid:border-[#e59a86]',
          )}
        />
        <Button type="submit" variant="lightSolid" className="min-h-12 flex-none px-5.5 text-[0.9375rem] tracking-[0.1em]">
          Subscribe
        </Button>
      </div>
      <p id="footer-email-status" role="status" className={cn('mt-2 text-[0.9375rem]', error ? 'font-medium text-[#f0b3a3]' : 'text-on-dark-muted', !error && !done && 'sr-only')}>
        {error || (done ? 'Thank you — please confirm your subscription in the new tab.' : '')}
      </p>
    </form>
  );
}
