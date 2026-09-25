import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { site } from '@/content/site';
import { config } from '@/lib/config';
import { navCollections } from '@/lib/catalog/server';
import { StoreProvider } from '@/lib/store';
import { DEFAULT_DESCRIPTION, JsonLd } from '@/lib/seo';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Toast } from '@/components/ui/Toast';
import { MotionRoot } from '@/components/animations/MotionRoot';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-cormorant', display: 'swap' });
const sans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-dm-sans', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: 'Karungali Malas, Rudraksha & Spiritual Products | AathiLife', template: '%s | AathiLife' },
  description: DEFAULT_DESCRIPTION,
  applicationName: 'AathiLife',
  icons: {
    icon: [{ url: '/assets/logo/favicon-32.png', sizes: '32x32', type: 'image/png' }],
    apple: '/assets/logo/apple-touch-icon.png',
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#1f3326',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AathiLife',
  alternateName: 'Aathi Life',
  url: `${config.siteUrl}/`,
  logo: `${config.siteUrl}/assets/logo/icon-512.png`,
  email: site.email,
  telephone: site.phone,
  founder: { '@type': 'Person', name: 'Gokul Ram' },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '3/33 Manakkarai, Villukuri',
    addressLocality: 'Kanyakumari District',
    addressRegion: 'Tamil Nadu',
    postalCode: '629180',
    addressCountry: 'IN',
  },
  sameAs: ['https://www.instagram.com/aathi_life/', 'https://www.youtube.com/@gokul_yog', 'https://www.facebook.com/share/195jFnTReH/'],
};

// Runs before first paint: lets CSS pre-hide reveal targets only when JS is available.
const jsFlag = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }: { children: ReactNode }) {
  const collections = navCollections();
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
        <link rel="preconnect" href="https://cdn.shopify.com" crossOrigin="" />
        <JsonLd data={organization} />
      </head>
      <body>
        <StoreProvider>
          <a
            href="#main"
            className="fixed top-[-60px] left-3 z-1000 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-on-dark transition-[top] focus:top-3"
          >
            Skip to content
          </a>
          <AnnouncementBar />
          <Header collections={collections} />
          <main id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
          <MobileMenu collections={collections} />
          <SearchOverlay />
          <CartDrawer />
          <Toast />
          <MotionRoot />
        </StoreProvider>
      </body>
    </html>
  );
}
