import { useShopStore } from '../../../store/useShopStore';
import { selectCartQuantity } from '../../../store/selectors';

export function CartCounter() {
  const quantity = useShopStore(selectCartQuantity);

  return <p>Cart: {quantity} items</p>;
}
