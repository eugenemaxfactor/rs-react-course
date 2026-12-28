import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchProducts } from './productApi';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('fetchProducts', () => {
  it('returns products from a successful API response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        products: [
          {
            id: 1,
            title: 'First watch',
            price: 100,
            description: 'A watch',
            category: 'watches',
            thumbnail: 'first-watch.jpg',
          },
        ],
      }),
    });

    await expect(fetchProducts()).resolves.toEqual([
      {
        id: 1,
        title: 'First watch',
        price: 100,
        description: 'A watch',
        category: 'watches',
        thumbnail: 'first-watch.jpg',
      },
    ]);
  });

  it('throws an error when the API responds with an HTTP error', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(fetchProducts()).rejects.toThrow('Failed to fetch products: 500');
  });
});
