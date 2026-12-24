/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */

import { useEffect } from 'react';
import { useShopStore } from './store/useShopStore';
import { ProductList } from './components/ProductList';

import { CartList } from './components/CartList';
import { CartSummary } from './components/CartSummary';

export function App() {
  const loadProducts = useShopStore((state) => state.loadProducts);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <main>
      <h1>Mini-shop — start here</h1>
      <CartSummary />

      <ProductList />
      <CartList />
    </main>
  );
}
