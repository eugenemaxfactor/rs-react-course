import type { Product } from '../types/product';

interface CartItemCardProps {
  product: Product;
  quantity: number;
}

export function CartItemCard({ product, quantity }: CartItemCardProps) {
  return (
    <article>
      <h3>{product.title}</h3>
      <p>Price: ${product.price}</p>
      <p>Quantity: {quantity}</p>
      <p>Subtotal: ${product.price * quantity}</p>
    </article>
  );
}
