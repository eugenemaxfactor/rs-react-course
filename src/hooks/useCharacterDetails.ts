import { useState, useEffect } from 'react';
import type { CharacterDetails, UseCharacterDetailsResult } from '../types/character';
import { fetchCharacterById } from '../services/characterApi';

export function useCharacterDetails(id: string | undefined): UseCharacterDetailsResult {
  const [character, setCharacter] = useState<CharacterDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    if (!id) return;
    const loadCharacter = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchCharacterById(id);
        if (!ignore) {
          setCharacter(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to fetch character');
          setCharacter(null);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadCharacter();

    return () => {
      ignore = true;
    };
  }, [id]);

  return { character, error, isLoading };
}
