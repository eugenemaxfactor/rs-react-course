import { create } from 'zustand';
import type { Product } from '../types/product';
import type { CartItem } from '../types/cart';
import { fetchProducts } from '../services/productApi';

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

export const useShopStore = create<ShopState>()((set) => ({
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

      set({ products: products });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load products',
      });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: (productId) => {
    set((state) => {
      const existingItem = state.cart.find((item) => item.productId === productId);

      if (existingItem) {
        return {
          cart: state.cart.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }

      return {
        cart: [...state.cart, { productId, quantity: 1 }],
      };
    });
  },

  removeItem: (productId) => {
    set((state) => {
      const updatedCart = state.cart.filter((item) => item.productId !== productId);

      return {
        cart: updatedCart,
      };
    });
  },

  changeQuantity: (productId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 0) {
      return;
    }

    set((state) => {
      if (quantity === 0) {
        return {
          cart: state.cart.filter((item) => item.productId !== productId),
        };
      }

      return {
        cart: state.cart.map((item) =>
          item.productId === productId ? { ...item, quantity } : item,
        ),
      };
    });
  },
}));
