interface AddToCartButtonProps {
  label: string;
  onAdd: (productId: number) => void;
}

export function AddToCartButton({ label, onAdd }: AddToCartButtonProps) {
  return (
    <button type="button" onClick={() => onAdd}>
      {label}
    </button>
  );
}
