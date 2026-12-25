interface RemoveButtonProps {
  onClick: () => void;
}

import styles from './Button.module.css';
import trashIcon from '../../../../images/trash.svg';

export function RemoveButton({ onClick }: RemoveButtonProps) {
  return (
    <button
      aria-label="Remove item from cart"
      className={styles.iconControl}
      title="Remove item from cart"
      type="button"
      onClick={onClick}
    >
      <img src={trashIcon} alt="" />
    </button>
  );
}
