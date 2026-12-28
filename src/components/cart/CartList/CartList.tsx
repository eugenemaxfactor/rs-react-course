import { useShopStore } from '../../../store/useShopStore';
import {
  selectCart,
  selectProducts,
  selectRemoveItem,
  selectChangeQuantity,
  selectIsLoading,
  selectError,
} from '../../../store/selectors';
import { CartItemCard } from '../CartItemCard/CartItemCard';
import { EmptyCart } from '../EmptyCart/EmptyCart';
import styles from './CartList.module.css';

export function CartList() {
  const cart = useShopStore(selectCart);
  const products = useShopStore(selectProducts);
  const removeItem = useShopStore(selectRemoveItem);
  const changeQuantity = useShopStore(selectChangeQuantity);
  const isLoading = useShopStore(selectIsLoading);
  const error = useShopStore(selectError);

  if (cart.length === 0) {
    return <EmptyCart />;
  }

  if (isLoading) {
    return <p className={styles.state}>Loading product information...</p>;
  }

  if (error) {
    return (
      <p className={styles.state} role="alert">
        {error}
      </p>
    );
  }

  return (
    <section className={styles.list}>
      <h2 className={styles.title}>Cart</h2>
      {cart.map((cartItem) => {
        const product = products.find((item) => item.id === cartItem.productId);

        if (!product) {
          return <p key={cartItem.productId}>Product information is unavailable</p>;
        }

        return (
          <CartItemCard
            key={cartItem.productId}
            product={product}
            quantity={cartItem.quantity}
            onRemove={() => removeItem(cartItem.productId)}
            onIncrease={() => changeQuantity(cartItem.productId, cartItem.quantity + 1)}
            onDecrease={() => changeQuantity(cartItem.productId, cartItem.quantity - 1)}
          />
        );
      })}
    </section>
  );
}
