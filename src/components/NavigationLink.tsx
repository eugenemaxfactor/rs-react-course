import type { ReactNode } from 'react';
import { NavLink } from 'react-router';

interface NavigationLinkProps {
  to: string;
  children: ReactNode;
  end?: boolean;
}

export function NavigationLink({ to, children, end = false }: NavigationLinkProps) {
  return (
    <NavLink to={to} end={end}>
      {children}
    </NavLink>
  );
}
