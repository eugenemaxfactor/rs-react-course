import type { Product, ProductsResponse } from '../types/product';

const PRODUCTS_URL = 'https://dummyjson.com/products/category/mens-watches?limit=0';

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`);
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}
