import { Link, useSearchParams } from 'react-router';
import type { CharacterListProps } from '../types/character';
import { buildCatalogQuery } from '../utils/catalogQuery';

export function CharacterList({ characters }: CharacterListProps) {
  const [searchParams] = useSearchParams();
  // Собирает строку query-параметров, чтобы при открытии деталей персонажа сохранить текущие page и search
  const query = buildCatalogQuery(searchParams);

  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <Link to={`/characters/${character.id}?${query}`}>{character.name}</Link>
        </li>
      ))}
    </ul>
  );
}
