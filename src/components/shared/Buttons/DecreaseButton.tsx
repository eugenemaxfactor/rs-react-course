interface DecreaseButtonProps {
  onClick: () => void;
}

import styles from './Button.module.css';

export function DecreaseButton({ onClick }: DecreaseButtonProps) {
  return (
    <button className={styles.control} type="button" onClick={onClick}>
      -
    </button>
  );
}
