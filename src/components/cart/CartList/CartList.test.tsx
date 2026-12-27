import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../../../store/useShopStore';
import { CartList } from './CartList';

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
});
