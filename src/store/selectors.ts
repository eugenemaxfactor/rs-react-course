import type { ShopState } from './useShopStore';

export const selectProducts = (state: ShopState) => state.products;

export const selectCart = (state: ShopState) => state.cart;

export const selectAddItem = (state: ShopState) => state.addItem;

export const selectRemoveItem = (state: ShopState) => state.removeItem;

export const selectChangeQuantity = (state: ShopState) => state.changeQuantity;

export const selectIsLoading = (state: ShopState) => state.isLoading;

export const selectError = (state: ShopState) => state.error;

//Функция принимает состояние Store и возвращает число.
export const selectCartQuantity = (state: ShopState): number =>
  state.cart.reduce((total, item) => total + item.quantity, 0);

export const selectCartTotal = (state: ShopState): number | null => {
  return state.cart.reduce<number | null>((total, item) => {
    if (total === null) {
      return null;
    }

    const product = state.products.find((product) => product.id === item.productId);

    if (!product) {
      return null;
    }

    return total + product.price * item.quantity;
  }, 0);
};
