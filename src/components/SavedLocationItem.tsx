import type { SavedLocation } from '../types/savedLocation';
import { getWeatherDescription } from '../utils/weather';
import { formatTemperature } from '../utils/temperature';

interface SavedLocationItemProps {
  city: SavedLocation;
  onSelect: (location: SavedLocation) => void;
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
}

export function SavedLocationItem({ city, onSelect, onRemove, onRefresh }: SavedLocationItemProps) {
  return (
    <li>
      <button type="button" onClick={() => onSelect(city)}>
        {city.name}
      </button>

      {city.status === 'idle' && <p>Нет данных о погоде</p>}

      {city.status === 'loading' && <p>Загрузка...</p>}

      {city.status === 'success' && city.weather && (
        <>
          <p>Температура: {formatTemperature(city.weather.tempC, city.units)}</p>
          <p>{getWeatherDescription(city.weather.code)}</p>
        </>
      )}

      {city.status === 'error' && <p role="alert">{city.error}</p>}

      <button type="button" onClick={() => onRemove(city.id)}>
        Удалить
      </button>
      <button type="button" disabled={city.status === 'loading'} onClick={() => onRefresh(city)}>
        Обновить
      </button>
    </li>
  );
}
