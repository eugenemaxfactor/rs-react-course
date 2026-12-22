import styles from '../../styles/button.module.css';

interface MyButtonProps {
  type?: 'button' | 'submit' | 'reset';
  title: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onClick?: () => void;
}

export function MyButton({
  type = 'button',
  title,
  variant = 'primary',
  disabled,
  onClick,
}: MyButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[variant]}`}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      {title}
    </button>
  );
}
