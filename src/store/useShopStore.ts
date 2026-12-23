import { create } from 'zustand';
import type { Product } from '../types/product';
import type { CartItem } from '../types/cart';
import { fetchProducts } from '../services/productApi';

interface ShopState {
  products: Product[];
  cart: CartItem[];
  isLoading: boolean;
  error: string | null;

  loadProducts: () => Promise<void>;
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
}));
