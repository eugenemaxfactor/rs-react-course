import type { SavedLocation } from '../../types/savedLocation';
import './SavedLocationItem.css';
import { getWeatherDescription } from '../../utils/weather/weather';
import { formatTemperature, normalizeTemperature } from '../../utils/temperature/temperature';
import { useEffect } from 'react';
import { fetchWeather } from '../../api/weather/weather';

interface SavedLocationItemProps {
  city: SavedLocation;
  onSelect: (location: SavedLocation) => void;
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
  onWeatherUpdate: (
    id: string,
    update: {
      status: SavedLocation['status'];
      weather?: SavedLocation['weather'];
      error?: string;
    },
  ) => void;
}

export function SavedLocationItem({
  city,
  onSelect,
  onRemove,
  onRefresh,
  onWeatherUpdate,
}: SavedLocationItemProps) {
  useSavedLocationWeather(city, onWeatherUpdate);

  return (
    <li className="saved-location">
      <button className="saved-location-name" type="button" onClick={() => onSelect(city)}>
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

      <div className="saved-location-actions">
        <button className="saved-location-remove" type="button" onClick={() => onRemove(city.id)}>
          Удалить
        </button>
        <button type="button" disabled={city.status === 'loading'} onClick={() => onRefresh(city)}>
          Обновить
        </button>
      </div>
    </li>
  );
}

function useSavedLocationWeather(
  city: SavedLocation,
  onWeatherUpdate: SavedLocationItemProps['onWeatherUpdate'],
) {
  useEffect(() => {
    if (city.status !== 'loading') {
      return;
    }

    let ignore = false;

    fetchWeather({
      latitude: city.latitude,
      longitude: city.longitude,
      units: city.units,
    })
      .then((data) => {
        if (ignore) {
          return;
        }

        onWeatherUpdate(city.id, {
          status: 'success',
          weather: {
            tempC: normalizeTemperature(data.temperature, city.units),
            code: data.weatherCode,
            fetchedAt: Date.now(),
          },
          error: undefined,
        });
      })
      .catch(() => {
        if (ignore) {
          return;
        }

        onWeatherUpdate(city.id, {
          status: 'error',
          error: 'Не удалось обновить погоду',
        });
      });

    return () => {
      ignore = true;
    };
  }, [city.status, city.id, city.latitude, city.longitude, city.units, onWeatherUpdate]);
}
