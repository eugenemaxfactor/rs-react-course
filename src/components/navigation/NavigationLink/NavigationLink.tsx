import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import styles from './NavigationLink.module.css';

interface NavigationLinkProps {
  to: string;
  children: ReactNode;
  end?: boolean;
}

export function NavigationLink({ to, children, end = false }: NavigationLinkProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
    >
      {children}
    </NavLink>
  );
}
