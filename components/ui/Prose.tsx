'use client';
import type { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/cn';

/**
 * Renders sanitised store HTML (sanitised at sync time by scripts/sync-catalog.mjs).
 * Internal links navigate client-side; external links open safely in a new tab.
 */
export function Prose({ html, className }: { html: string; className?: string }) {
  const router = useRouter();
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/') && !href.startsWith('//')) {
      e.preventDefault();
      router.push(href);
    } else if (/^https?:/i.test(href) && !href.includes(window.location.host)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  };
  // delegated link handling; the links themselves remain keyboard-native
  return <div className={cn('prose', className)} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
