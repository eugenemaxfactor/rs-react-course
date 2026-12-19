import { useEffect, useState } from 'react';
import type { Character, CharactersPageProps } from '../../types/character';
import { fetchCharacters } from '../../services/characterApi';
import { CharacterList } from '../../components/CharacterList/CharacterList';
import Pagination from '../../components/Pagination/Pagination';

export default function CharactersPage({ page, search, onPageChange }: CharactersPageProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(0);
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
          setTotalPages(data.info.pages);
        }
      } catch {
        if (!ignore) {
          setError('Failed to load characters');
          setCharacters([]);
          setTotalPages(0);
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
      {!isLoading && !error && characters.length > 0 && (
        <div>
          <CharacterList characters={characters} />
          {totalPages > 0 && (
            <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
          )}
        </div>
      )}
    </section>
  );
}
