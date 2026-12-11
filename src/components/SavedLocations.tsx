import type { SavedLocation } from '../types/savedLocation';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  cities: SavedLocation[];
  onSelect: (location: SavedLocation) => void;
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
}

export function SavedLocations({ cities, onSelect, onRemove, onRefresh }: SavedLocationsProps) {
  return (
    <section>
      <h2>Сохранённые города</h2>

      <ul>
        {cities.map((city) => (
          <SavedLocationItem
            key={city.id}
            city={city}
            onSelect={onSelect}
            onRemove={onRemove}
            onRefresh={onRefresh}
          />
        ))}
      </ul>
    </section>
  );
}
