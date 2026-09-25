/**
 * Commerce integration with the live AathiLife Shopify store.
 *
 * Checkout: Shopify cart permalinks (`/cart/{variant}:{qty},…`) create a real
 * cart on aathilife.com and open Shopify's hosted checkout, where address,
 * shipping, COD eligibility, taxes and payment are handled. No API
 * credentials needed. `discount` applies a discount code on arrival.
 *
 * Customer accounts: Shopify customer accounts (passwordless sign-in) on the
 * store domain. To render orders/addresses inside this app instead, add a
 * Customer Account API client (see README → "Accounts") — a server-side
 * integration; never expose private tokens as NEXT_PUBLIC_* variables.
 */
import { config } from '../config';
import type { CartLine } from '../types';

const store = config.storeUrl;

export function checkoutUrl(lines: Pick<CartLine, 'variantId' | 'quantity'>[], opts: { note?: string; discount?: string } = {}) {
  const items = lines.filter((l) => l.quantity > 0).map((l) => `${l.variantId}:${l.quantity}`);
  const params = new URLSearchParams({ ref: 'aathilife-redesign' });
  if (opts.note) params.set('note', opts.note);
  if (opts.discount) params.set('discount', opts.discount);
  return `${store}/cart/${items.join(',')}?${params}`;
}

export const accountUrls = {
  login: `${store}/account/login`,
  register: `${store}/account/register`,
  account: `${store}/account`,
  orders: `${store}/account/orders`,
  profile: `${store}/account/profile`,
  addresses: `${store}/account/addresses`,
  logout: `${store}/account/logout`,
};

/** Shopify contact form endpoint (standard `form_type=contact`, and `form_type=customer` for newsletter). */
export const contactEndpoint = `${store}/contact#contact_form`;
