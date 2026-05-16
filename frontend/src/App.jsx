import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/ui/Navbar';

const HomePage    = lazy(() => import('./pages/HomePage'));
const ShopPage    = lazy(() => import('./pages/ShopPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CartPage    = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AdminPage   = lazy(() => import('./pages/AdminPage'));

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0f0f0f]">
        <Navbar />
        <main>
          <Suspense fallback={
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/admin"    element={<AdminPage />} />
            </Routes>
          </Suspense>
        </main>
        <footer className="border-t border-white/10 text-center py-8 text-white/30 text-sm">
          © 2026 LUXE STORE — Premium Fashion & Accessories
        </footer>
      </div>
      <Toaster position="bottom-right" />
    </BrowserRouter>
  );
}

export default App;
