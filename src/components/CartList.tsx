import { useShopStore } from '../store/useShopStore';
import { selectCart, selectProducts } from '../store/selectors';
import { CartItemCard } from './CartItemCard';

export function CartList() {
  const cart = useShopStore(selectCart);
  const products = useShopStore(selectProducts);

  if (cart.length === 0) {
    return <p>Your cart is empty</p>;
  }

  return (
    <section>
      <h2>Cart</h2>
      {cart.map((cartItem) => {
        const product = products.find((item) => item.id === cartItem.productId);

        if (!product) {
          return <p key={cartItem.productId}>Product information is unavailable</p>;
        }

        return (
          <CartItemCard key={cartItem.productId} product={product} quantity={cartItem.quantity} />
        );
      })}
    </section>
  );
}
