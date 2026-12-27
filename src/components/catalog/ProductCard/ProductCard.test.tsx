import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../../../store/useShopStore';
import type { Product } from '../../../types/product';
import { ProductCard } from './ProductCard';

const product: Product = {
  id: 1,
  title: 'First watch',
  description: 'A watch',
  category: 'watches',
  price: 100,
  discountPercentage: 10,
  rating: 4.5,
  stock: 5,
  thumbnail: 'first-watch.jpg',
  images: ['first-watch.jpg'],
};

beforeEach(() => {
  useShopStore.setState(useShopStore.getInitialState());
  localStorage.clear();
});

describe('ProductCard', () => {
  it('renders product details and adds the product to the store', () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole('img', { name: product.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(useShopStore.getState().cart).toEqual([{ productId: product.id, quantity: 1 }]);
  });
});
