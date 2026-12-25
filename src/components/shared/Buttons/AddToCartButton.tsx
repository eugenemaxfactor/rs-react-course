interface AddToCartButtonProps {
  label: string;
  onAdd: () => void;
}

import styles from './Button.module.css';
import buttonStyles from './AddToCartButton.module.css';

export function AddToCartButton({ label, onAdd }: AddToCartButtonProps) {
  return (
    <button className={`${styles.control} ${buttonStyles.button}`} type="button" onClick={onAdd}>
      {label}
    </button>
  );
}
