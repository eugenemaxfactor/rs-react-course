import { Link, useSearchParams } from 'react-router';
import type { CharacterListProps } from '../../types/character';
import { buildCatalogQuery } from '../../utils/catalogQuery';
import styles from './CharacterList.module.css';

export function CharacterList({ characters }: CharacterListProps) {
  const [searchParams] = useSearchParams();
  // Собирает строку query-параметров, чтобы при открытии деталей персонажа сохранить текущие page и search
  const query = buildCatalogQuery(searchParams);

  return (
    <ul className={styles.list}>
      {characters.map((character) => (
        <li className={styles.item} key={character.id}>
          <Link className={styles.link} to={`/characters/${character.id}?${query}`}>
            <span className={styles.name}>{character.name}</span>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
