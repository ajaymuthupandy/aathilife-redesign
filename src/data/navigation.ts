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
    title: 'Collections',
    items: [
      { label: 'Karungali', to: '/collections/karungali' },
      { label: 'Rudraksham', to: '/collections/rudraksham' },
      { label: 'Spatikam', to: '/collections/spatikam' },
      { label: 'Gemstones', to: '/collections/gemstone-bracelet' },
      { label: 'Silver Pure (925)', to: '/collections/silver-925' },
      { label: 'Panchaloha (Impon)', to: '/collections/panchaloha-impon' },
      { label: 'Red Sandalwood', to: '/collections/red-sandalwood' },
      { label: 'Zodiac', to: '/collections/zodiac' },
    ],
  },
  {
    title: 'Shop',
    items: [
      { label: 'All Products', to: '/collections/all' },
      { label: 'All Categories', to: '/pages/shop-categories' },
      { label: 'Mala', to: '/collections/mala' },
      { label: 'Bracelets', to: '/collections/bracelet' },
      { label: 'Dollar Pendants', to: '/collections/pendant' },
      { label: 'Idols & Statues', to: '/collections/statues' },
      { label: 'Ayurvedic Products', to: '/collections/ayurvedic-products' },
      { label: 'Sabarimala Essentials', to: '/collections/sabarimala-season-essentials' },
    ],
  },
  {
    title: 'Quick links',
    items: [
      { label: 'My orders', to: '/account/orders' },
      { label: 'Track order', to: '/account/orders' },
      { label: 'Blogs', to: '/blogs/aathi-journal' },
      { label: 'Yoga Classes', to: '/pages/yoga-classes' },
      { label: 'FAQs', to: '/pages/faqs' },
      { label: 'Support', to: '/pages/support' },
      { label: 'About Us', to: '/pages/about' },
      { label: 'Contact', to: '/pages/contact' },
    ],
  },
  {
    title: 'Policies',
    items: [
      { label: 'Privacy Policy', to: '/pages/privacy-policy' },
      { label: 'Terms & Conditions', to: '/pages/terms-conditions' },
      { label: 'Cancellation & Return Policy', to: '/pages/refund-policy' },
      { label: 'Shipping Policy', to: '/policies/shipping-policy' },
      { label: 'Refund Policy', to: '/policies/refund-policy' },
      { label: 'Terms of Service', to: '/policies/terms-of-service' },
    ],
  },
];

export const yogaExternal = site.yogaUrl;
