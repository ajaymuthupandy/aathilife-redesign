import Link from 'next/link';
import { policyNav } from '@/content/navigation';
import type { Policy } from '@/lib/types';
import { Reveal } from '@/components/animations/Reveal';
import { Prose } from '@/components/ui/Prose';
import { Eyebrow, PageHero } from '@/components/ui/primitives';

/** Store policy (legal wording synced verbatim from aathilife.com) with the policy index. */
export function PolicyView({ policy, path }: { policy: Policy; path: string }) {
  return (
    <Reveal>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Policies' }, { label: policy.title }]} eyebrow="Aathi Life policies" title={policy.title} />
      <section className="wrap grid items-start justify-between gap-16 py-section-tight lg:grid-cols-[minmax(0,760px)_260px] grid-cols-1">
        <Prose html={policy.body} className="[&_a]:underline" />
        <nav aria-label="Other policies" className="lg:sticky lg:top-[calc(var(--spacing-header)+24px)]">
          <Eyebrow>Policies</Eyebrow>
          <ul className="mt-3.5 grid gap-1">
            {policyNav.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  aria-current={r.href === path ? 'page' : undefined}
                  className="block border-b border-line py-2 text-sm text-ink-2 hover:text-forest aria-[current=page]:font-semibold aria-[current=page]:text-forest"
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </Reveal>
  );
}
