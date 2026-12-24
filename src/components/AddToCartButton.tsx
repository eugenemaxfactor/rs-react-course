interface AddToCartButtonProps {
  productId: number;
  label: string;
  onAdd: (productId: number) => void;
}

export function AddToCartButton({ productId, label, onAdd }: AddToCartButtonProps) {
  return (
    <button type="button" onClick={() => onAdd(productId)}>
      {label}
    </button>
  );
}
