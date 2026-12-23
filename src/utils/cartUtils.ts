import type { CartItem } from '../types/cart';

export function addCartItem(cart: CartItem[], productId: number): CartItem[] {
  const existingItem = cart.find((item) => item.productId === productId);

  if (existingItem) {
    return cart.map((item) =>
      item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [...cart, { productId, quantity: 1 }];
}

export function removeCartItem(cart: CartItem[], productId: number): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function updateCartQuantity(
  cart: CartItem[],
  productId: number,
  quantity: number,
): CartItem[] {
  if (quantity === 0) {
    return removeCartItem(cart, productId);
  }

  return cart.map((item) => (item.productId === productId ? { ...item, quantity } : item));
}
