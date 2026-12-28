import { describe, it, expect, beforeEach } from 'vitest';
import { useShopStore } from './useShopStore';

describe('Shop Store', () => {
  beforeEach(() => {
    useShopStore.setState(useShopStore.getInitialState());
  });

  it('adds a new item to the cart', () => {
    useShopStore.getState().addItem(101);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 1 }]);
  });

  it('increases quantity of an existing item', () => {
    useShopStore.getState().addItem(101);
    useShopStore.getState().addItem(101);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 2 }]);
  });

  it('	adds two different items to the cart', () => {
    useShopStore.getState().addItem(101);
    useShopStore.getState().addItem(102);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([
      { productId: 101, quantity: 1 },
      { productId: 102, quantity: 1 },
    ]);
  });

  it('changes the quantity of an existing item', () => {
    useShopStore.getState().addItem(101);
    useShopStore.getState().changeQuantity(101, 5);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 5 }]);
  });

  it('removes an item when quantity is zero', () => {
    useShopStore.getState().addItem(101);
    useShopStore.getState().changeQuantity(101, 0);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([]);
  });

  it('ignores negative quantities', () => {
    useShopStore.getState().addItem(101);
    useShopStore.getState().changeQuantity(101, -5);

    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 1 }]);
  });

  it('removes an existing item from the cart', () => {
    // Arrange
    useShopStore.getState().addItem(101);
    useShopStore.getState().addItem(102);

    // Act
    useShopStore.getState().removeItem(101);

    // Assert
    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 102, quantity: 1 }]);
  });

  it('ignores removal of a nonexistent item', () => {
    // Arrange
    useShopStore.getState().addItem(101);

    // Act
    useShopStore.getState().removeItem(999);

    // Assert
    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 1 }]);
  });

  it('empties the cart when the last item is removed', () => {
    // Arrange
    useShopStore.getState().addItem(101);

    // Act
    useShopStore.getState().removeItem(101);

    // Assert
    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([]);
  });

  it('ignores fractional quantities', () => {
    // Arrange
    useShopStore.getState().addItem(101);

    // Act
    useShopStore.getState().changeQuantity(101, 2.5);

    // Assert
    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 1 }]);
  });

  it('ignores quantity changes for nonexistent items', () => {
    // Arrange
    useShopStore.getState().addItem(101);

    // Act
    useShopStore.getState().changeQuantity(999, 5);

    // Assert
    const cart = useShopStore.getState().cart;

    expect(cart).toEqual([{ productId: 101, quantity: 1 }]);
  });
});
