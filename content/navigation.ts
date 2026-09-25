import type { NavItem } from '@/lib/types';

/** Primary navigation — same destinations and order as the live header. */
export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Categories', href: '/pages/shop-categories' },
  { label: 'Products', href: '/collections/all' },
  { label: 'Blogs', href: '/blogs/aathi-journal' },
  { label: 'Yoga Classes', href: '/pages/yoga-classes' },
  { label: 'FAQs', href: '/pages/faqs' },
  { label: 'About', href: '/pages/about' },
  { label: 'Support', href: '/pages/support' },
  { label: 'Contact', href: '/pages/contact' },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: 'Quick links',
    items: [
      { label: 'My orders', href: '/account/orders' },
      { label: 'Track order', href: '/account/orders' },
      { label: 'Blogs', href: '/blogs/aathi-journal' },
      { label: 'Support', href: '/pages/support' },
      { label: 'About Us', href: '/pages/about' },
    ],
  },
  {
    title: 'Policies',
    items: [
      { label: 'Privacy Policy', href: '/pages/privacy-policy' },
      { label: 'Terms & Conditions', href: '/pages/terms-conditions' },
      { label: 'Cancellation & Return Policy', href: '/pages/refund-policy' },
    ],
  },
];

/** Every policy route (policy sidebar + sitemap). */
export const policyNav: NavItem[] = [
  { label: 'Privacy Policy', href: '/pages/privacy-policy' },
  { label: 'Terms & Conditions', href: '/pages/terms-conditions' },
  { label: 'Cancellation & Return Policy', href: '/pages/refund-policy' },
  { label: 'Shipping Policy', href: '/policies/shipping-policy' },
  { label: 'Refund Policy', href: '/policies/refund-policy' },
  { label: 'Terms of Service', href: '/policies/terms-of-service' },
  { label: 'Privacy policy (Shopify)', href: '/policies/privacy-policy' },
  { label: 'Contact information', href: '/policies/contact-information' },
];

export const POPULAR_SEARCHES = ['Karungali mala', 'Rudraksha', 'Spatika', 'Pyrite', 'Green Jade', 'Panchaloha', 'Silver 925', 'Zodiac bracelet', 'Tulasi', 'Yoga mat'];
