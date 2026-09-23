import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartLine } from './types';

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
type Panel = null | 'cart' | 'search' | 'menu';
interface UI {
  panel: Panel;
  open: (p: Exclude<Panel, null>) => void;
  close: () => void;
  toast: string | null;
  notify: (msg: string) => void;
}
const UICtx = createContext<UI | null>(null);

/* ---------------- Cart ---------------- */
interface Cart {
  lines: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
  add: (line: Omit<CartLine, 'quantity'>, qty?: number, openDrawer?: boolean) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  /** refresh prices from live data */
  reprice: (updates: { variantId: number; price: number; compareAt: number | null }[]) => void;
}
const CartCtx = createContext<Cart | null>(null);

/* ---------------- Wishlist ---------------- */
interface Wishlist {
  handles: string[];
  has: (h: string) => boolean;
  toggle: (h: string, title?: string) => void;
}
const WishCtx = createContext<Wishlist | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lines, setLines] = useState<CartLine[]>(() => read('aathi.cart.v1', []));
  const [handles, setHandles] = useState<string[]>(() => read('aathi.wishlist.v1', []));

  useEffect(() => write('aathi.cart.v1', lines), [lines]);
  useEffect(() => write('aathi.wishlist.v1', handles), [handles]);
  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'aathi.cart.v1') setLines(read('aathi.cart.v1', []));
      if (e.key === 'aathi.wishlist.v1') setHandles(read('aathi.wishlist.v1', []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const ui = useMemo<UI>(
    () => ({ panel, open: (p) => setPanel(p), close: () => setPanel(null), toast, notify: setToast }),
    [panel, toast],
  );

  const add = useCallback<Cart['add']>((line, qty = 1, openDrawer = true) => {
    setLines((ls) => {
      const found = ls.find((l) => l.variantId === line.variantId);
      if (found) return ls.map((l) => (l.variantId === line.variantId ? { ...l, ...line, quantity: Math.min(99, l.quantity + qty) } : l));
      return [...ls, { ...line, quantity: qty }];
    });
    if (openDrawer) setPanel('cart');
    else setToast(`Added to cart — ${line.title}`);
  }, []);

  const cart = useMemo<Cart>(() => {
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const savings = lines.reduce((s, l) => s + (l.compareAt && l.compareAt > l.price ? (l.compareAt - l.price) * l.quantity : 0), 0);
    return {
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotal,
      savings,
      add,
      setQty: (id, qty) =>
        setLines((ls) => (qty <= 0 ? ls.filter((l) => l.variantId !== id) : ls.map((l) => (l.variantId === id ? { ...l, quantity: Math.min(99, qty) } : l)))),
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
  }, [lines, add]);

  const wish = useMemo<Wishlist>(
    () => ({
      handles,
      has: (h) => handles.includes(h),
      toggle: (h, title) =>
        setHandles((hs) => {
          const on = hs.includes(h);
          setToast(on ? `Removed from wishlist${title ? ` — ${title}` : ''}` : `Saved to wishlist${title ? ` — ${title}` : ''}`);
          return on ? hs.filter((x) => x !== h) : [h, ...hs];
        }),
    }),
    [handles],
  );

  return (
    <UICtx.Provider value={ui}>
      <CartCtx.Provider value={cart}>
        <WishCtx.Provider value={wish}>{children}</WishCtx.Provider>
      </CartCtx.Provider>
    </UICtx.Provider>
  );
}

const use = <T,>(ctx: React.Context<T | null>, name: string) => {
  const v = useContext(ctx);
  if (!v) throw new Error(`${name} used outside StoreProvider`);
  return v;
};
export const useUI = () => use(UICtx, 'useUI');
export const useCart = () => use(CartCtx, 'useCart');
export const useWishlist = () => use(WishCtx, 'useWishlist');
