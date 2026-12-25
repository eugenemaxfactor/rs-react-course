import { useShopStore } from '../../../store/useShopStore';
import { selectProducts } from '../../../store/selectors';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductList.module.css';

export function ProductList() {
  const products = useShopStore(selectProducts);

  const isLoading = useShopStore((state) => state.isLoading);

  const error = useShopStore((state) => state.error);

  if (isLoading) {
    return <p className={styles.state}>Loading products...</p>;
  }

  if (error) {
    return (
      <p className={styles.state} role="alert">
        {error}
      </p>
    );
  }

  return (
    <section className={styles.list}>
      <h2 className={styles.title}>Products</h2>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
