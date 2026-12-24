import type { Product } from '../types/product';
import { DecreaseButton } from './Buttons/DecreaseButton';
import { IncreaseButton } from './Buttons/IncreaseButton';
import { RemoveButton } from './Buttons/RemoveButton';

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
    <article>
      <h3>{product.title}</h3>
      <p>Price: ${product.price}</p>
      <p>Quantity: {quantity}</p>
      <p>Subtotal: ${product.price * quantity}</p>
      <div>
        <DecreaseButton onClick={onDecrease} />
        {quantity}
        <IncreaseButton onClick={onIncrease} />
      </div>
      <RemoveButton onClick={onRemove} />
    </article>
  );
}
