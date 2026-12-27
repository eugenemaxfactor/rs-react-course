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
});
