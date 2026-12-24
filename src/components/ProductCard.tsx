import type { Product } from '../types/product';
import { useShopStore } from '../store/useShopStore';
import { selectAddItem } from '../store/selectors';
import { AddToCartButton } from './Buttons/AddToCartButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useShopStore(selectAddItem);

  const handleAddToCart = () => {
    addItem(product.id);
  };

  return (
    <article>
      <h3>{product.title}</h3>
      <p>${product.price}</p>
      <AddToCartButton label="Add to cart" onAdd={handleAddToCart} />
    </article>
  );
}
