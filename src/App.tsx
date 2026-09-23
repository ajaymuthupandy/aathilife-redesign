import { lazy, Suspense, useEffect, useRef } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation, useParams } from 'react-router-dom';
import { StoreProvider } from '@/lib/store';
import { loadCatalog } from '@/lib/catalog';
import { gsap, prefersReducedMotion, refreshSoon, ScrollTrigger } from '@/animations/gsap';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MobileMenu } from '@/components/MobileMenu';
import { SearchOverlay } from '@/components/SearchOverlay';
import { CartDrawer } from '@/components/CartDrawer';
import { Loading, Toast } from '@/components/ui';
import HomePage from '@/pages/Home';

const CollectionPage = lazy(() => import('@/pages/Collection'));
const ProductPage = lazy(() => import('@/pages/Product'));
const SearchPage = lazy(() => import('@/pages/Search'));
const CartPage = lazy(() => import('@/pages/Cart'));
const CheckoutPage = lazy(() => import('@/pages/Checkout'));
const AccountPage = lazy(() => import('@/pages/Account'));
const WishlistPage = lazy(() => import('@/pages/Wishlist'));
const JournalPage = lazy(() => import('@/pages/Journal'));
const ArticlePage = lazy(() => import('@/pages/Article'));
const AboutPage = lazy(() => import('@/pages/About'));
const ContactPage = lazy(() => import('@/pages/Contact'));
const SupportPage = lazy(() => import('@/pages/Support'));
const FaqsPage = lazy(() => import('@/pages/Faqs'));
const YogaPage = lazy(() => import('@/pages/Yoga'));
const CategoriesPage = lazy(() => import('@/pages/Categories'));
const PolicyPage = lazy(() => import('@/pages/Policy'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

// Warm the catalogue as early as possible (header search, mega menu, rails).
void loadCatalog();

function Layout() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);

  // Soft page entrance + keep ScrollTrigger measurements correct as async content lands.
  useEffect(() => {
    if (main.current && !prefersReducedMotion()) gsap.fromTo(main.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' });
    refreshSoon(300);
  }, [pathname]);
  useEffect(() => {
    if (!main.current) return;
    let last = main.current.offsetHeight;
    const ro = new ResizeObserver(() => {
      const h = main.current?.offsetHeight || 0;
      if (Math.abs(h - last) > 40) {
        last = h;
        refreshSoon(200);
      }
    });
    ro.observe(main.current);
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className={pathname === '/' ? 'main main--home' : 'main'}>
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileMenu />
      <SearchOverlay />
      <CartDrawer />
      <Toast />
      <ScrollRestoration getKey={(loc) => loc.pathname} />
    </>
  );
}

/** Redirect preserving a param, e.g. /blogs/:article → /blogs/aathi-journal/:article */
function To({ to }: { to: (p: Record<string, string | undefined>) => string }) {
  const params = useParams();
  const { search } = useLocation();
  return <Navigate to={to(params) + search} replace />;
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/collections', element: <Navigate to="/pages/shop-categories" replace /> },
      { path: '/collections/:handle', element: <CollectionPage /> },
      { path: '/collections/:collection/products/:handle', element: <ProductPage /> },
      { path: '/products/:handle', element: <ProductPage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/account', element: <AccountPage view="dashboard" /> },
      { path: '/account/login', element: <AccountPage view="login" /> },
      { path: '/account/register', element: <AccountPage view="register" /> },
      { path: '/account/orders', element: <AccountPage view="orders" /> },
      { path: '/account/profile', element: <AccountPage view="profile" /> },
      { path: '/account/addresses', element: <AccountPage view="addresses" /> },
      { path: '/wishlist', element: <WishlistPage /> },
      { path: '/blogs/aathi-journal', element: <JournalPage /> },
      { path: '/blogs/aathi-journal/tagged/:tag', element: <JournalPage /> },
      { path: '/blogs/aathi-journal/:article', element: <ArticlePage /> },
      { path: '/pages/about', element: <AboutPage /> },
      { path: '/pages/contact', element: <ContactPage /> },
      { path: '/pages/support', element: <SupportPage /> },
      { path: '/pages/faqs', element: <FaqsPage /> },
      { path: '/pages/yoga-classes', element: <YogaPage /> },
      { path: '/pages/shop-categories', element: <CategoriesPage /> },
      { path: '/pages/:handle', element: <PolicyPage /> },
      { path: '/policies/:handle', element: <PolicyPage /> },
      // short / legacy aliases → canonical Shopify-style URLs
      { path: '/about', element: <Navigate to="/pages/about" replace /> },
      { path: '/contact', element: <Navigate to="/pages/contact" replace /> },
      { path: '/support', element: <Navigate to="/pages/support" replace /> },
      { path: '/faqs', element: <Navigate to="/pages/faqs" replace /> },
      { path: '/faq', element: <Navigate to="/pages/faqs" replace /> },
      { path: '/yoga', element: <Navigate to="/pages/yoga-classes" replace /> },
      { path: '/yoga-classes', element: <Navigate to="/pages/yoga-classes" replace /> },
      { path: '/categories', element: <Navigate to="/pages/shop-categories" replace /> },
      { path: '/products', element: <Navigate to="/collections/all" replace /> },
      { path: '/shop', element: <Navigate to="/collections/all" replace /> },
      { path: '/blogs', element: <Navigate to="/blogs/aathi-journal" replace /> },
      { path: '/blog', element: <Navigate to="/blogs/aathi-journal" replace /> },
      { path: '/blogs/:article', element: <To to={(p) => `/blogs/aathi-journal/${p.article}`} /> },
      { path: '/login', element: <Navigate to="/account/login" replace /> },
      { path: '/register', element: <Navigate to="/account/register" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
