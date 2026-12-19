import { useState } from 'react';
import { MyButton } from '../MyButton/MyButton';
import { MyInput } from '../MyInput/MyInput';
import styles from './SearchSubmit.module.css';

interface SearchSubmitProps {
  onSearch: (value: string) => void;
  initialSearch: string;
}

export function SearchSubmit({ onSearch, initialSearch }: SearchSubmitProps) {
  const [draftSearch, setDraftSearch] = useState<string>(initialSearch || '');

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraftSearch(event.target.value);
  };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(draftSearch);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="character-search">
        Search characters
      </label>

      <div className={styles.controls}>
        <MyInput id="character-search" type="search" value={draftSearch} onChange={onChange} />

        <MyButton type="submit" title="Search" variant="primary" />
      </div>
    </form>
  );
}
