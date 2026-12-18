import { useState, useEffect } from 'react';
import { Link, useSearchParams, useParams } from 'react-router';
import type { CharacterDetails } from '../types/character';
import { fetchCharacterById } from '../services/characterApi';
import { buildCatalogQuery } from '../utils/catalogQuery';

export default function CharacterDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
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

  // Собирает строку query-параметров, чтобы при закрытии деталей вернуться на прежние page и search
  const query = buildCatalogQuery(searchParams);

  return (
    <aside>
      <h3>Character details</h3>

      {isLoading && <p>Loading...</p>}

      {error && <p>{error}</p>}

      {!isLoading && !error && character && (
        <div>
          <img src={character.image} alt={character.name} />
          <p>
            <b>Name:</b> {character.name}
          </p>
          <p>
            <b>Status:</b> {character.status}
          </p>
          <p>
            <b>Species:</b> {character.species}
          </p>
          <p>
            <b>Origin:</b> {character.origin.name}
          </p>
          <p>
            <b>Location:</b> {character.location.name}
          </p>
          <p>
            <b>Episode:</b> {character.episode.length}
          </p>
        </div>
      )}

      <Link to={`/characters?${query}`}>Close details</Link>
    </aside>
  );
}
