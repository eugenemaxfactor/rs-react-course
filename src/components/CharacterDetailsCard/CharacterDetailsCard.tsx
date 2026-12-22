import type { CharacterDetailsCardProps } from '../../types/character';

import styles from './CharacterDetailsCard.module.css';

export default function CharacterDetailsCard({ character }: CharacterDetailsCardProps) {
  return (
    <div className={styles.content}>
      <img className={styles.image} src={character.image} alt={character.name} />

      <div className={styles.identity}>
        <h4 className={styles.name}>{character.name}</h4>
        <span className={styles.status} data-status={character.status}>
          <span className={styles.statusDot} aria-hidden="true" />
          {character.status}
        </span>
      </div>

      <dl className={styles.details}>
        <div className={styles.detailItem}>
          <dt>Species</dt>
          <dd>{character.species}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Gender</dt>
          <dd>{character.gender}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Origin</dt>
          <dd>{character.origin.name}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Location</dt>
          <dd>{character.location.name}</dd>
        </div>
      </dl>

      <div className={styles.episodeSummary}>
        <span className={styles.episodeCount}>{character.episode.length}</span>
        <span>episodes appeared</span>
      </div>
    </div>
  );
}
