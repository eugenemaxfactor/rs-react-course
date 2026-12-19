import type { CharactersPageProps } from '../../types/character';
import { CharacterList } from '../../components/CharacterList/CharacterList';
import Pagination from '../../components/Pagination/Pagination';
import { useCharacters } from '../../hooks/useCharacters';

export default function CharactersPage({ page, search, onPageChange }: CharactersPageProps) {
  const { characters, totalPages, isLoading, error } = useCharacters(page, search);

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
