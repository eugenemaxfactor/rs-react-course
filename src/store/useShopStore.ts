import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../types/product';
import type { CartItem } from '../types/cart';
import { fetchProducts } from '../services/productApi';
import { addCartItem, removeCartItem, updateCartQuantity } from '../utils/cartUtils';

export interface ShopState {
  products: Product[];
  cart: CartItem[];
  isLoading: boolean;
  error: string | null;

  loadProducts: () => Promise<void>;
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      products: [],
      cart: [],
      isLoading: false,
      error: null,

      loadProducts: async () => {
        set({
          isLoading: true,
          error: null,
        });

        try {
          const products = await fetchProducts();

          set({ products });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to load products',
          });
        } finally {
          set({ isLoading: false });
        }
      },

      addItem: (productId) => {
        set((state) => ({
          cart: addCartItem(state.cart, productId),
        }));
      },

      removeItem: (productId) => {
        set((state) => ({
          cart: removeCartItem(state.cart, productId),
        }));
      },

      changeQuantity: (productId, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 0) {
          return;
        }

        set((state) => ({
          cart: updateCartQuantity(state.cart, productId, quantity),
        }));
      },
    }),
    {
      name: 'shop-cart-storage',
      partialize: (state) => ({ cart: state.cart }),
    },
  ),
);
