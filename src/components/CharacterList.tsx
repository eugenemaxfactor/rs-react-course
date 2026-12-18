import { Link, useSearchParams } from 'react-router';
import type { CharacterListProps } from '../types/character';

export function CharacterList({ characters }: CharacterListProps) {
  const [searchParams] = useSearchParams();
  const page = searchParams.get('page') || '1';
  const search = searchParams.get('search') || '';

  const linkParams = new URLSearchParams({ page });
  if (search) {
    linkParams.set('search', search);
  }
  const query = linkParams.toString();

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
