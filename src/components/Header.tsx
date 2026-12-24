import { CartSummary } from './CartSummary';
import { NavigationLink } from './NavigationLink';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Header() {
  return (
    <header>
      <h1>Watch Store</h1>
      <CartSummary />
      <nav>
        <NavigationLink to="/" end>
          Catalog
        </NavigationLink>
        <NavigationLink to="/cart">Cart</NavigationLink>
      </nav>
      <ThemeSwitcher />
    </header>
  );
}
