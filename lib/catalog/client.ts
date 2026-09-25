'use client';
/**
 * Browser-side catalogue access. The catalogue is emitted at build time as a
 * static JSON route (app/data/catalog.json) and loaded once, lazily, by the
 * features that need the full list: search, filtering, wishlist.
 */
import { useEffect, useState } from 'react';
import type { Catalog, LiveProduct, RawCatalog } from '@/lib/types';
import { hydrateCatalog } from './shared';

let promise: Promise<Catalog> | null = null;
let value: Catalog | null = null;

export function loadCatalog(): Promise<Catalog> {
  if (!promise) {
    promise = fetch('/data/catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`catalogue ${res.status}`);
        return res.json() as Promise<RawCatalog>;
      })
      .then((raw) => (value = hydrateCatalog(raw)));
    promise.catch(() => (promise = null));
  }
  return promise;
}

/** Catalogue hook. `enabled: false` defers the download (e.g. until search opens). */
export function useCatalog(enabled = true): { catalog: Catalog | null; error: Error | null } {
  const [catalog, setCatalog] = useState<Catalog | null>(value);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    if (catalog || !enabled) return;
    let alive = true;
    loadCatalog().then(
      (c) => alive && setCatalog(c),
      (e: Error) => alive && setError(e),
    );
    return () => {
      alive = false;
    };
  }, [catalog, enabled]);
  return { catalog, error };
}

/** Live price/stock from the storefront (non-blocking; the static snapshot renders first). */
export async function loadLive(handle: string): Promise<LiveProduct | null> {
  try {
    const res = await fetch(`/api/product?handle=${encodeURIComponent(handle)}`);
    return res.ok ? ((await res.json()) as LiveProduct) : null;
  } catch {
    return null;
  }
}
