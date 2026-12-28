import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from './useShopStore';

const STORAGE_KEY = 'shop-cart-storage';

beforeEach(() => {
  localStorage.clear();
  useShopStore.setState(useShopStore.getInitialState());
});

describe('shop store persistence', () => {
  it('saves the cart to localStorage after adding an item', () => {
    useShopStore.getState().addItem(1);

    const storedValue = localStorage.getItem(STORAGE_KEY);

    expect(storedValue).not.toBeNull();
    expect(JSON.parse(storedValue ?? '')).toEqual({
      state: {
        cart: [{ productId: 1, quantity: 1 }],
      },
      version: 0,
    });
  });

  it('rehydrates the cart from localStorage', async () => {
    useShopStore.setState({ cart: [] });

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: {
          cart: [{ productId: 2, quantity: 3 }],
        },
        version: 0,
      }),
    );

    await useShopStore.persist.rehydrate();

    await waitFor(() => {
      expect(useShopStore.getState().cart).toEqual([{ productId: 2, quantity: 3 }]);
    });
  });
});
