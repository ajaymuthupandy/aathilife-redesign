'use client';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartLine } from './types';

const CART_KEY = 'aathi.cart.v1';
const WISH_KEY = 'aathi.wishlist.v1';

const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — state stays in memory */
  }
};

/* ---------------- UI (drawers & overlays) ---------------- */
export type Panel = null | 'cart' | 'search' | 'menu';
interface UI {
  panel: Panel;
  open: (p: Exclude<Panel, null>) => void;
  close: () => void;
  toast: string | null;
  notify: (msg: string) => void;
}
const UICtx = createContext<UI | null>(null);

/* ---------------- Cart ---------------- */
export type NewCartLine = Omit<CartLine, 'quantity'>;
interface Cart {
  /** false until the saved cart has been read from this device (avoids SSR/hydration mismatch) */
  ready: boolean;
  lines: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
  add: (line: NewCartLine, qty?: number, openDrawer?: boolean) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  /** refresh prices from live data */
  reprice: (updates: { variantId: number; price: number; compareAt: number | null }[]) => void;
}
const CartCtx = createContext<Cart | null>(null);

/* ---------------- Wishlist ---------------- */
interface Wishlist {
  ready: boolean;
  handles: string[];
  has: (h: string) => boolean;
  toggle: (h: string, title?: string) => void;
}
const WishCtx = createContext<Wishlist | null>(null);

export const MAX_QTY = 99;

/** Cart, wishlist and overlay state — persisted per device in localStorage and synced across tabs. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [handles, setHandles] = useState<string[]>([]);

  // Hydrate from storage after mount so the server HTML and first client render match.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of device storage
    setLines(read(CART_KEY, []));
    setHandles(read(WISH_KEY, []));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setLines(read(CART_KEY, []));
      if (e.key === WISH_KEY) setHandles(read(WISH_KEY, []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => {
    if (ready) write(CART_KEY, lines);
  }, [lines, ready]);
  useEffect(() => {
    if (ready) write(WISH_KEY, handles);
  }, [handles, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const ui = useMemo<UI>(() => ({ panel, open: (p) => setPanel(p), close: () => setPanel(null), toast, notify: setToast }), [panel, toast]);

  const add = useCallback<Cart['add']>((line, qty = 1, openDrawer = true) => {
    setLines((ls) => {
      const found = ls.find((l) => l.variantId === line.variantId);
      if (found) return ls.map((l) => (l.variantId === line.variantId ? { ...l, ...line, quantity: Math.min(MAX_QTY, l.quantity + qty) } : l));
      return [...ls, { ...line, quantity: Math.min(MAX_QTY, qty) }];
    });
    if (openDrawer) setPanel('cart');
    else setToast(`Added to cart — ${line.title}`);
  }, []);

  const cart = useMemo<Cart>(() => {
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const savings = lines.reduce((s, l) => s + (l.compareAt && l.compareAt > l.price ? (l.compareAt - l.price) * l.quantity : 0), 0);
    return {
      ready,
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotal,
      savings,
      add,
      setQty: (id, qty) =>
        setLines((ls) => (qty <= 0 ? ls.filter((l) => l.variantId !== id) : ls.map((l) => (l.variantId === id ? { ...l, quantity: Math.min(MAX_QTY, qty) } : l)))),
      remove: (id) => setLines((ls) => ls.filter((l) => l.variantId !== id)),
      clear: () => setLines([]),
      reprice: (updates) =>
        setLines((ls) =>
          ls.map((l) => {
            const u = updates.find((x) => x.variantId === l.variantId);
            return u && (u.price !== l.price || u.compareAt !== l.compareAt) ? { ...l, price: u.price, compareAt: u.compareAt } : l;
          }),
        ),
    };
  }, [lines, add, ready]);

  const wish = useMemo<Wishlist>(
    () => ({
      ready,
      handles,
      has: (h) => handles.includes(h),
      toggle: (h, title) => {
        const on = handles.includes(h);
        setToast(on ? `Removed from wishlist${title ? ` — ${title}` : ''}` : `Saved to wishlist${title ? ` — ${title}` : ''}`);
        setHandles((hs) => (hs.includes(h) ? hs.filter((x) => x !== h) : [h, ...hs]));
      },
    }),
    [handles, ready],
  );

  return (
    <UICtx value={ui}>
      <CartCtx value={cart}>
        <WishCtx value={wish}>{children}</WishCtx>
      </CartCtx>
    </UICtx>
  );
}

const required = <T,>(v: T | null, name: string): T => {
  if (!v) throw new Error(`${name} used outside StoreProvider`);
  return v;
};
export const useUI = () => required(use(UICtx), 'useUI');
export const useCart = () => required(use(CartCtx), 'useCart');
export const useWishlist = () => required(use(WishCtx), 'useWishlist');
