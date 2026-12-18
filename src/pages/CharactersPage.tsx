import { useEffect, useState } from 'react';
import type { Character, CharactersPageProps } from '../types/character';
import { fetchCharacters } from '../services/characterApi';
import { CharacterList } from '../components/CharacterList';

export default function CharactersPage({ page, search }: CharactersPageProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadCharacters() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchCharacters(page, search);

        if (!ignore) {
          setCharacters(data.results);
        }
      } catch {
        if (!ignore) {
          setError('Не удалось загрузить персонажей');
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadCharacters();

    return () => {
      ignore = true;
    };
  }, [page, search]);

  return (
    <section>
      <h3>Character list</h3>
      {isLoading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!isLoading && !error && characters.length === 0 && <p>No characters found</p>}
      {!isLoading && !error && characters.length > 0 && <CharacterList characters={characters} />}
    </section>
  );
}
