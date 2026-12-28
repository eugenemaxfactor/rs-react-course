import type { Product } from '../../../types/product';
import { useShopStore } from '../../../store/useShopStore';
import { selectAddItem } from '../../../store/selectors';
import { AddToCartButton } from '../../shared/Buttons/AddToCartButton';
import styles from './ProductCard.module.css';
import { formatCurrency } from '../../../utils/formatCurrency';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useShopStore(selectAddItem);

  const handleAddToCart = () => {
    addItem(product.id);
  };

  return (
    <article className={styles.card}>
      <img className={styles.image} src={product.thumbnail} alt={product.title} />
      <h3 className={styles.title}>{product.title}</h3>
      <p className={styles.price}>{formatCurrency(product.price)}</p>
      <div className={styles.button}>
        <AddToCartButton label="Add to cart" onAdd={handleAddToCart} />
      </div>
    </article>
  );
}
