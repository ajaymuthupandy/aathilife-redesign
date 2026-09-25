import Link from 'next/link';
import type { Metadata } from 'next';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Eyebrow, leadClass } from '@/components/ui/primitives';

export const metadata: Metadata = { title: { absolute: 'Page not found | AathiLife' }, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[min(60vh,560px)] flex-col justify-center gap-6 py-section">
      <Eyebrow>404</Eyebrow>
      <h1 className="text-h1">This path leads elsewhere.</h1>
      <p className={leadClass}>The page you were looking for has moved or no longer exists. Try searching the catalogue or begin again from home.</p>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/" className={buttonClass({ variant: 'solid' })}>
          Back to home <Arrow />
        </Link>
        <Link href="/collections/all" className={buttonClass()}>
          All products
        </Link>
        <Link href="/search" className={buttonClass()}>
          Search
        </Link>
      </div>
    </section>
  );
}
