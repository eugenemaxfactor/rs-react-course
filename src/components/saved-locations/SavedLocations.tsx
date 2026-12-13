import type { SavedLocation } from '../../types/savedLocation';
import './SavedLocations.css';
import { SavedLocationItem } from '../saved-location-item/SavedLocationItem';

interface SavedLocationsProps {
  cities: SavedLocation[];
  onSelect: (location: SavedLocation) => void;
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
  onWeatherUpdate: (
    id: string,
    update: Pick<SavedLocation, 'status' | 'weather' | 'error'>,
  ) => void;
}

export function SavedLocations({
  cities,
  onSelect,
  onRemove,
  onRefresh,
  onWeatherUpdate,
}: SavedLocationsProps) {
  return (
    <section className="saved-locations">
      <h2>Сохранённые города</h2>

      <ul>
        {cities.map((city) => (
          <SavedLocationItem
            key={city.id}
            city={city}
            onSelect={onSelect}
            onRemove={onRemove}
            onRefresh={onRefresh}
            onWeatherUpdate={onWeatherUpdate}
          />
        ))}
      </ul>
    </section>
  );
}
