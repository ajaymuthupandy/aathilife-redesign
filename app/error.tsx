'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { site } from '@/content/site';
import { Button, buttonClass } from '@/components/ui/Button';
import { Eyebrow, leadClass } from '@/components/ui/primitives';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="wrap flex min-h-[min(60vh,560px)] flex-col justify-center gap-6 py-section">
      <Eyebrow>Something went wrong</Eyebrow>
      <h1 className="text-h1">We could not load this page.</h1>
      <p className={leadClass}>
        Please try again. If it keeps happening, WhatsApp us at {site.whatsappLabel} and we will help you complete your order.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="solid" onClick={reset}>
          Try again
        </Button>
        <Link href="/" className={buttonClass()}>
          Back to home
        </Link>
      </div>
    </section>
  );
}
