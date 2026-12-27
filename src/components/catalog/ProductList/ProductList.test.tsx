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
});
