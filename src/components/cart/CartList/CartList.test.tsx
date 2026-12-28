import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../../../store/useShopStore';
import type { Product } from '../../../types/product';
import { CartList } from './CartList';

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

describe('CartList', () => {
  it('renders the empty-cart state when the cart has no items', () => {
    render(<CartList />);

    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();
    expect(screen.getByText('Add a product to see it here.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('renders cart items from the store', () => {
    useShopStore.setState({
      products: [product],
      cart: [{ productId: product.id, quantity: 2 }],
    });

    render(<CartList />);

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('$200.00')).toBeInTheDocument();
    expect(screen.queryByText('Your cart is empty')).not.toBeInTheDocument();
  });

  it('renders the loading state while product information is loading', () => {
    useShopStore.setState({
      cart: [{ productId: product.id, quantity: 1 }],
      isLoading: true,
    });

    render(<CartList />);

    expect(screen.getByText('Loading product information...')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('renders the error state when product information cannot be loaded', () => {
    useShopStore.setState({
      cart: [{ productId: product.id, quantity: 1 }],
      error: 'Failed to load products',
    });

    render(<CartList />);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
    expect(screen.queryByRole('heading', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('renders an unavailable-product message when the cart item is missing from the catalog', () => {
    useShopStore.setState({
      cart: [{ productId: 999, quantity: 1 }],
      products: [],
    });

    render(<CartList />);

    expect(screen.getByText('Product information is unavailable')).toBeInTheDocument();
  });
});
