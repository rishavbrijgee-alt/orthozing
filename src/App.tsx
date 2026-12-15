import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductPage } from './pages/ProductPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AboutPage, ContactPage, FaqsPage, PolicyPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';

function PageRouter() {
  const { currentPath, navigate } = useStore();
  const cleanPath = (currentPath.split('?')[0] || '/').replace(/\/+$/, '') || '/';

  if (cleanPath === '/') return <HomePage />;
  if (cleanPath === '/shop') return <ShopPage />;
  if (cleanPath.startsWith('/products/')) {
    const slug = cleanPath.replace('/products/', '');
    return <ProductPage slug={slug} />;
  }
  if (cleanPath === '/checkout') return <CheckoutPage />;
  if (cleanPath.startsWith('/order-confirmed/')) {
    const orderId = cleanPath.replace('/order-confirmed/', '');
    return <OrderConfirmationPage orderId={orderId} />;
  }
  if (cleanPath === '/track-order') return <TrackOrderPage />;
  if (cleanPath === '/about') return <AboutPage />;
  if (cleanPath === '/contact') return <ContactPage />;
  if (cleanPath === '/faqs') return <FaqsPage />;
  if (cleanPath === '/policies/shipping') return <PolicyPage type="shipping" />;
  if (cleanPath === '/policies/returns') return <PolicyPage type="returns" />;
  if (cleanPath === '/policies/privacy') return <PolicyPage type="privacy" />;
  if (cleanPath === '/policies/terms') return <PolicyPage type="terms" />;
  if (cleanPath === '/admin') return <AdminPage />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#14231B]">Page Not Found</h1>
      <p className="text-sm text-[#526258]">
        We could not find the page you requested. Explore our Ayurvedic joint and muscle care
        formulations below.
      </p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="px-6 py-2.5 rounded-lg bg-[#163024] text-white text-sm font-semibold"
      >
        Return to Home
      </button>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Layout>
        <PageRouter />
      </Layout>
      <CartDrawer />
    </StoreProvider>
  );
}
