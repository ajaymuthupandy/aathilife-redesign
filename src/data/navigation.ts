import type { NavItem } from '@/lib/types';
import { site } from './site';

/** Primary navigation — same destinations and order as the live header. */
export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/pages/shop-categories' },
  { label: 'Products', to: '/collections/all' },
  { label: 'Blogs', to: '/blogs/aathi-journal' },
  { label: 'Yoga Classes', to: '/pages/yoga-classes' },
  { label: 'FAQs', to: '/pages/faqs' },
  { label: 'About', to: '/pages/about' },
  { label: 'Support', to: '/pages/support' },
  { label: 'Contact', to: '/pages/contact' },
];

export const utilityNav: NavItem[] = [
  { label: 'My orders', to: '/account/orders' },
  { label: 'Track order', to: '/account/orders' },
  { label: 'Wishlist', to: '/wishlist' },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: 'Quick links',
    items: [
      { label: 'My orders', to: '/account/orders' },
      { label: 'Track order', to: '/account/orders' },
      { label: 'Blogs', to: '/blogs/aathi-journal' },
      { label: 'Support', to: '/pages/support' },
      { label: 'About Us', to: '/pages/about' },
    ],
  },
  {
    title: 'Policies',
    items: [
      { label: 'Privacy Policy', to: '/pages/privacy-policy' },
      { label: 'Terms & Conditions', to: '/pages/terms-conditions' },
      { label: 'Cancellation & Return Policy', to: '/pages/refund-policy' },
    ],
  },
];

export const yogaExternal = site.yogaUrl;
