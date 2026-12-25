import { CartSummary } from '../../cart/CartSummary/CartSummary';
import { NavigationLink } from '../NavigationLink/NavigationLink';
import { ThemeSwitcher } from '../../theme/ThemeSwitcher/ThemeSwitcher';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Watch Store</h1>
      <CartSummary />
      <nav className={styles.navigation}>
        <NavigationLink to="/" end>
          Catalog
        </NavigationLink>
        <NavigationLink to="/cart">Cart</NavigationLink>
      </nav>
      <div className={styles.themeSwitcher}>
        <ThemeSwitcher />
      </div>
    </header>
  );
}
