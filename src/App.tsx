import { useEffect } from 'react';
import { Routes, Route } from 'react-router';

import { useShopStore } from './store/useShopStore';

import { RootLayout } from './layouts/RootLayout';
import { CatalogPage } from './pages/CatalogPage';
import { CartPage } from './pages/CartPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  const loadProducts = useShopStore((state) => state.loadProducts);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<CatalogPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
