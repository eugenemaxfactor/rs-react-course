import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../../types/product';
import { CartItemCard } from './CartItemCard';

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

describe('CartItemCard', () => {
  it('renders item details and calls cart action callbacks', () => {
    const onRemove = vi.fn();
    const onIncrease = vi.fn();
    const onDecrease = vi.fn();

    render(
      <CartItemCard
        product={product}
        quantity={2}
        onRemove={onRemove}
        onIncrease={onIncrease}
        onDecrease={onDecrease}
      />,
    );

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText('$100.00 / item')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('$200.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '-' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove item from cart' }));

    expect(onIncrease).toHaveBeenCalledOnce();
    expect(onDecrease).toHaveBeenCalledOnce();
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
