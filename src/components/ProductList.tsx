import { useShopStore } from '../store/useShopStore';
import { selectProducts } from '../store/selectors';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const products = useShopStore(selectProducts);

  const isLoading = useShopStore((state) => state.isLoading);

  const error = useShopStore((state) => state.error);

  if (isLoading) {
    return <p>Loading products...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h2>Products</h2>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
