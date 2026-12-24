import type { Product } from '../types/product';
import { useShopStore } from '../store/useShopStore';
import { addItem } from '../store/selectors';
import { AddToCartButton } from './AddToCartButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItemF = useShopStore(addItem);

  const handleAddToCart = () => {
    addItemF(product.id);
  };

  return (
    <article>
      <h3>{product.title}</h3>
      <p>${product.price}</p>
      <AddToCartButton productId={product.id} label="Add to cart" onAdd={handleAddToCart} />
    </article>
  );
}
