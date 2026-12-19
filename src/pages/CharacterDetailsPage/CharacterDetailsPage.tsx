import { useState, useEffect } from 'react';
import { useSearchParams, useParams } from 'react-router';
import type { CharacterDetails } from '../../types/character';
import { fetchCharacterById } from '../../services/characterApi';
import { buildCatalogQuery } from '../../utils/catalogQuery';
import { ButtonLink } from '../../components/ButtonLink/ButtonLink';
import CharacterDetailsCard from '../../components/CharacterDetailsCard/CharacterDetailsCard';
import styles from './CharacterDetailsPage.module.css';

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
    <aside className={styles.card}>
      <div className={styles.header}>
        <ButtonLink to={`/characters?${query}`}>← Back</ButtonLink>
        <div className={styles.headingBlock}>
          <h3 className={styles.title}>Characters Details</h3>
        </div>
      </div>

      {isLoading && <p className={styles.message}>Loading character...</p>}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {!isLoading && !error && character && <CharacterDetailsCard character={character} />}
    </aside>
  );
}
