interface IncreaseButtonProps {
  onClick: () => void;
}

import styles from './Button.module.css';

export function IncreaseButton({ onClick }: IncreaseButtonProps) {
  return (
    <button className={styles.control} type="button" onClick={onClick}>
      +
    </button>
  );
}
