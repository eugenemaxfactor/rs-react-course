import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../../../store/useShopStore';
import { ProductList } from './ProductList';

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
});
