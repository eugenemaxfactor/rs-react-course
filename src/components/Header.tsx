import { CartSummary } from './CartSummary';
import { NavigationLink } from './NavigationLink';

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
    </header>
  );
}
