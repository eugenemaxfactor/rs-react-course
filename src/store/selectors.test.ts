import { describe, it, expect, beforeEach } from 'vitest';
import { useShopStore } from './useShopStore';
import { selectCartQuantity } from './selectors';

beforeEach(() => {
  useShopStore.setState(useShopStore.getInitialState());
});

describe('selectCartQuantity with an empty cart', () => {
  it('returns zero', () => {
    useShopStore.setState({ cart: [] });

    const quantity = selectCartQuantity(useShopStore.getState());

    expect(quantity).toBe(0);
  });
});

describe('selectCartQuantity with one cart item', () => {
  it('returns the item quantity', () => {
    useShopStore.setState({
      cart: [{ productId: 101, quantity: 4 }],
    });

    const quantity = selectCartQuantity(useShopStore.getState());

    expect(quantity).toBe(4);
  });
});

describe('selectCartQuantity with multiple cart items', () => {
  it('calculates total cart quantity', () => {
    useShopStore.setState({
      cart: [
        { productId: 101, quantity: 2 },
        { productId: 102, quantity: 3 },
      ],
    });

    const quantity = selectCartQuantity(useShopStore.getState());

    expect(quantity).toBe(5);
  });

  it('returns the total quantity for three cart items', () => {
    useShopStore.setState({
      cart: [
        { productId: 101, quantity: 2 },
        { productId: 102, quantity: 3 },
        { productId: 103, quantity: 5 },
      ],
    });

    const quantity = selectCartQuantity(useShopStore.getState());

    expect(quantity).toBe(10);
  });
});
