/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import { useState, useEffect } from 'react';
import { SearchBar, type Units } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { fetchWeather, type WeatherData } from './api/weather';
import { searchLocations, type Location } from './api/geocoding';
import type { SavedLocation } from './types/savedLocation';

const initialLocations: SavedLocation[] = [
  {
    id: 'berlin',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'idle',
  },
  {
    id: 'warsaw',
    name: 'Warsaw',
    latitude: 52.2297,
    longitude: 21.0122,
    units: 'metric',
    status: 'idle',
  },
  {
    id: 'prague',
    name: 'Prague',
    latitude: 50.0755,
    longitude: 14.4378,
    units: 'metric',
    status: 'idle',
  },
];

function getWeatherDescription(weatherCode: number): string {
  switch (weatherCode) {
    case 0:
      return 'Ясно';

    case 1:
      return 'Преимущественно ясно';

    case 2:
      return 'Переменная облачность';

    case 3:
      return 'Пасмурно';

    default:
      return 'Неизвестная погода';
  }
}

export function App() {
  const [searchedCity, setSearchedCity] = useState('');
  const [selectedCity, setSelectedCity] = useState('Berlin');
  const [units, setUnits] = useState<Units>('metric');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>(initialLocations);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);

  useEffect(() => {
    let ignore = false;

    searchLocations(selectedCity)
      .then((locations) => {
        const location = locations[0];

        if (!location) {
          throw new Error('Город не найден');
        }

        if (!ignore) {
          setCurrentLocation(location);
        }

        return location;
      })
      .then((location) => {
        return fetchWeather({
          latitude: location.latitude,
          longitude: location.longitude,
          units,
        });
      })
      .then((data) => {
        if (!ignore) {
          setWeather(data);
        }
      })
      .catch(() => {
        if (!ignore) {
          setWeatherError('Не удалось загрузить погоду');
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [selectedCity, units]);

  function handleSearch(city: string, newUnits: Units) {
    if (city !== selectedCity || newUnits !== units) {
      setIsLoading(true);
      setWeather(null);
      setWeatherError('');
      setCurrentLocation(null);
    }

    setSelectedCity(city);
    setUnits(newUnits);
    setSearchedCity(`${city} (${newUnits})`);
  }

  function handleSavedCitySelect(city: string) {
    if (city !== selectedCity || units !== 'metric') {
      setIsLoading(true);
      setWeather(null);
      setWeatherError('');
      setCurrentLocation(null);
    }

    setSelectedCity(city);
    setUnits('metric');
    setSearchedCity(`${city} (metric)`);
  }

  function handleAddLocation(location: SavedLocation): void {
    setSavedLocations((prev) => {
      const exist = prev.some(
        (city) => city.latitude === location.latitude && city.longitude === location.longitude,
      );
      if (exist) {
        return prev;
      }

      return [...prev, location];
    });
  }

  function handleRemoveLocation(id: string): void {
    setSavedLocations((prev) => {
      return prev.filter((city) => city.id !== id);
    });
  }

  function handleLocationStatus(id: string, status: SavedLocation['status']): void {
    setSavedLocations((prev) => {
      return prev.map((city) => {
        if (city.id === id) {
          return { ...city, status };
        }
        return city;
      });
    });
  }

  async function handleRefreshLocation(location: SavedLocation): Promise<void> {
    handleLocationStatus(location.id, 'loading');

    try {
      const data = await fetchWeather({
        latitude: location.latitude,
        longitude: location.longitude,
        units: location.units,
      });

      setSavedLocations((prev) =>
        prev.map((item) =>
          item.id === location.id
            ? {
                ...item,
                weather: { tempC: data.temperature, code: data.weatherCode, fetchedAt: Date.now() },
                status: 'success',
                error: undefined,
              }
            : item,
        ),
      );
    } catch {
      setSavedLocations((prev) =>
        prev.map((item) =>
          item.id === location.id
            ? { ...item, status: 'error', error: 'Не удалось обновить погоду' }
            : item,
        ),
      );
    }
  }

  function handleSaveCurrentLocation(): void {
    if (!currentLocation) return;

    handleAddLocation({
      id: String(currentLocation.id),
      name: currentLocation.name,
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      units,
      status: weather ? 'success' : 'idle',
      weather: weather
        ? { tempC: weather.temperature, code: weather.weatherCode, fetchedAt: Date.now() }
        : undefined,
    });
  }

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';
  const temperature = isLoading
    ? 'Загрузка...'
    : weather
      ? `${weather.temperature} ${temperatureUnit}`
      : '-';
  const description = isLoading
    ? 'Загрузка...'
    : weather
      ? getWeatherDescription(weather.weatherCode)
      : '-';

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      <WeatherCard city={selectedCity} temperature={temperature} description={description} />
      {weatherError && <p role="alert">{weatherError}</p>}
      {currentLocation && !isLoading && !weatherError && (
        <button type="button" onClick={handleSaveCurrentLocation}>
          Сохранить текущий город
        </button>
      )}
      <SavedLocations
        cities={savedLocations}
        onSelect={handleSavedCitySelect}
        onRemove={handleRemoveLocation}
        onRefresh={handleRefreshLocation}
      />
      {searchedCity && <p>Выбранный город: {searchedCity}</p>}
    </main>
  );
}
