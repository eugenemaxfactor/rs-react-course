import { describe, expect, it } from 'vitest';
import { selectCartTotal } from './selectors';
import type { ShopState } from './useShopStore';

describe('selectCartTotal', () => {
  it('calculates the total price of all cart items', () => {
    const state = {
      products: [
        { id: 1, title: 'First watch', price: 100 },
        { id: 2, title: 'Second watch', price: 50 },
      ],
      cart: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
    } as ShopState;

    expect(selectCartTotal(state)).toBe(350);
  });

  it('returns null when a cart item is missing from the catalog', () => {
    const state = {
      products: [{ id: 1, title: 'First watch', price: 100 }],
      cart: [{ productId: 999, quantity: 1 }],
    } as ShopState;

    expect(selectCartTotal(state)).toBeNull();
  });
});
