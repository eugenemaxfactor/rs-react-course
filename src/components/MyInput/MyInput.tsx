import styles from './MyInput.module.css';

interface MyInputProps {
  id: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function MyInput({ id, type, value, onChange }: MyInputProps) {
  return <input className={styles.input} id={id} type={type} value={value} onChange={onChange} />;
}
