import { useShopStore } from '../../../store/useShopStore';

import { selectCartQuantity, selectCartTotal } from '../../../store/selectors';
import styles from './CartSummary.module.css';
import { formatCurrency } from '../../../utils/formatCurrency';

export function CartSummary() {
  const quantity = useShopStore(selectCartQuantity);

  const total = useShopStore(selectCartTotal);

  const formattedTotal = total === null ? 'Unavailable' : formatCurrency(total);

  return (
    <section className={styles.summary}>
      <h2 className={styles.title}>Cart Summary</h2>

      <p className={styles.text}>Total items: {quantity}</p>
      <p className={styles.text}>Total price: {formattedTotal}</p>
    </section>
  );
}
