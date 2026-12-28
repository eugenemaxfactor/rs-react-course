import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../../../store/useShopStore';
import type { Product } from '../../../types/product';
import { ProductList } from './ProductList';

const products: Product[] = [
  {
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
  },
  {
    id: 2,
    title: 'Second watch',
    description: 'Another watch',
    category: 'watches',
    price: 50,
    discountPercentage: 5,
    rating: 4,
    stock: 3,
    thumbnail: 'second-watch.jpg',
    images: ['second-watch.jpg'],
  },
];

beforeEach(() => {
  useShopStore.setState(useShopStore.getInitialState());
  localStorage.clear();
});

describe('ProductList', () => {
  it('renders the loading state while products are loading', () => {
    useShopStore.setState({ isLoading: true });

    render(<ProductList />);

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
  });

  it('renders the error state when products cannot be loaded', () => {
    useShopStore.setState({ error: 'Failed to load products' });

    render(<ProductList />);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
    expect(screen.queryByRole('heading', { name: 'Products' })).not.toBeInTheDocument();
  });

  it('renders an empty catalog without loading or error messages', () => {
    render(<ProductList />);

    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.queryByText('Loading products...')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument();
  });

  it('renders product cards for a populated catalog', () => {
    useShopStore.setState({ products });

    render(<ProductList />);

    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: products[0].title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: products[1].title })).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Add to cart' })).toHaveLength(2);
  });
});
