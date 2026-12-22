import type { UseCharactersResult, Character } from '../types/character';
import { useState, useEffect } from 'react';
import { fetchCharacters } from '../services/characterApi';

export function useCharacters(page: number, search: string): UseCharactersResult {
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

  return { characters, totalPages, isLoading, error };
}
