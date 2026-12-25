import emptyCartIcon from '../../../../images/empty-cart.svg';
import styles from './EmptyCart.module.css';

export function EmptyCart() {
  return (
    <section className={styles.empty} aria-labelledby="empty-cart-title">
      <img className={styles.icon} src={emptyCartIcon} alt="" />
      <h2 className={styles.title} id="empty-cart-title">
        Your cart is empty
      </h2>
      <p className={styles.message}>Add a product to see it here.</p>
    </section>
  );
}
