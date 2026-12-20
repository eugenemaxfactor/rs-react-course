import { Link } from 'react-router';
import styles from '../../styles/button.module.css';

interface ButtonLinkProps {
  to: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

export function ButtonLink({ to, children, variant = 'secondary' }: ButtonLinkProps) {
  return (
    <Link className={`${styles.button} ${styles[variant]}`} to={to}>
      {children}
    </Link>
  );
}
