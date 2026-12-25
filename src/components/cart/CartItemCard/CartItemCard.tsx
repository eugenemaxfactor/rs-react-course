import type { Product } from '../../../types/product';
import { DecreaseButton } from '../../shared/Buttons/DecreaseButton';
import { IncreaseButton } from '../../shared/Buttons/IncreaseButton';
import { RemoveButton } from '../../shared/Buttons/RemoveButton';
import styles from './CartItemCard.module.css';
import { formatCurrency } from '../../../utils/formatCurrency';

interface CartItemCardProps {
  product: Product;
  quantity: number;

  onRemove: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

export function CartItemCard({
  product,
  quantity,
  onRemove,
  onIncrease,
  onDecrease,
}: CartItemCardProps) {
  return (
    <article className={styles.card}>
      <img className={styles.image} src={product.thumbnail} alt={product.title} />
      <div className={styles.details}>
        <h3 className={styles.title}>{product.title}</h3>
        <p className={styles.text}>{formatCurrency(product.price)} / item</p>
      </div>
      <div className={styles.purchaseRow}>
        <div className={styles.quantityControls}>
          <DecreaseButton onClick={onDecrease} />
          <span className={styles.quantity}>{quantity}</span>
          <IncreaseButton onClick={onIncrease} />
        </div>
        <div className={styles.total}>
          <span className={styles.totalLabel}>Subtotal</span>
          <p className={styles.subtotal}>{formatCurrency(product.price * quantity)}</p>
        </div>
      </div>
      <div className={styles.remove}>
        <RemoveButton onClick={onRemove} />
      </div>
    </article>
  );
}
