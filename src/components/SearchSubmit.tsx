import { useState } from 'react';
import { MyButton } from './MyButton';
import { MyInput } from './MyInput';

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
    <form onSubmit={handleSubmit}>
      <label htmlFor="character-search">Search characters</label>

      <MyInput id="character-search" type="search" value={draftSearch} onChange={onChange} />

      <MyButton type="submit" title="Search" />
    </form>
  );
}
