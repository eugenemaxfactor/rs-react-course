import { useShopStore } from '../store/useShopStore';

import { selectCartQuantity, selectCartTotal } from '../store/selectors';

export function CartSummary() {
  const quantity = useShopStore(selectCartQuantity);

  const total = useShopStore(selectCartTotal);

  const formattedTotal = total === null ? 'Unavailable' : `$${total.toFixed(2)}`;

  return (
    <section>
      <h2>Cart Summary</h2>

      <p>Total items: {quantity}</p>
      <p>Total price: {formattedTotal}</p>
    </section>
  );
}
