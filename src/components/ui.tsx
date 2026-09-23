import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useUI } from '@/lib/store';

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((it, i) => (
          <li key={i}>{it.to && i < items.length - 1 ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

/** Inner-page masthead. */
export function PageHero({ eyebrow, title, lead, crumbs, children, dark }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; crumbs?: { label: string; to?: string }[]; children?: ReactNode; dark?: boolean }) {
  return (
    <header className={`page-hero ${dark ? 'page-hero--dark on-dark' : ''}`}>
      <div className="container">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="page-hero__body">
          {eyebrow && <p className="eyebrow eyebrow--line">{eyebrow}</p>}
          <h1 className="h1" data-reveal-text="now">
            {title}
          </h1>
          {lead && (
            <div className="lead" data-reveal>
              {lead}
            </div>
          )}
          {children}
        </div>
      </div>
    </header>
  );
}

export function SectionHead({ eyebrow, title, body, action }: { eyebrow?: string; title: ReactNode; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="section-head">
      <div className="section-head__text">
        {eyebrow && <p className="eyebrow eyebrow--line">{eyebrow}</p>}
        <h2 className="h2" data-reveal-text>
          {title}
        </h2>
        {body && (
          <p className="lead" data-reveal>
            {body}
          </p>
        )}
      </div>
      {action && <div data-reveal>{action}</div>}
    </div>
  );
}

export function Toast() {
  const { toast } = useUI();
  return (
    <div className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
      {toast}
    </div>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="loading" role="status">
      <span className="loading__mark" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
