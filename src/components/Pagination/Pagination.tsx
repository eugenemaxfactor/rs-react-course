import styles from './Pagination.module.css';
import { MyButton } from '../MyButton/MyButton';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return (
    <div className={styles.pagination} aria-label="Pagination">
      <MyButton
        variant="secondary"
        title="Previous"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      />

      <span className={styles.status} aria-live="polite">
        Page {page} of {totalPages}
      </span>

      <MyButton
        variant="secondary"
        title="Next"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      />
    </div>
  );
}
