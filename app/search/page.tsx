import { Suspense } from 'react';
import { buildMetadata } from '@/lib/seo';
import { Spinner } from '@/components/ui/primitives';
import { SearchView } from '@/components/search/SearchView';

export const metadata = buildMetadata({ title: 'Search', description: 'Search the complete AathiLife catalogue.', path: '/search', noindex: true });

export default function SearchPage() {
  return (
    <Suspense fallback={<Spinner label="Loading search" />}>
      <SearchView />
    </Suspense>
  );
}
