import type { SavedLocation } from '../types/savedLocation';

interface SavedLocationsProps {
  cities: SavedLocation[];
  onSelect: (city: string) => void;
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
}

export function SavedLocations({ cities, onSelect, onRemove, onRefresh }: SavedLocationsProps) {
  return (
    <section>
      <h2>Сохранённые города</h2>

      <ul>
        {cities.map((city) => (
          <li key={city.id}>
            <button type="button" onClick={() => onSelect(city.name)}>
              {city.name}
            </button>
            <button type="button" onClick={() => onRemove(city.id)}>
              Удалить
            </button>
            <button type="button" onClick={() => onRefresh(city)}>
              Обновить
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
