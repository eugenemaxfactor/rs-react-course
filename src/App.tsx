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
import { normalizeTemperature } from './utils/temperature';
import { getWeatherDescription } from './utils/weather';
import type { SearchRequest } from './types/SearchRequest';

export function App() {
  const [searchedCity, setSearchedCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [searchRequest, setSearchRequest] = useState<SearchRequest>({
    city: 'Berlin',
    units: 'metric',
  });

  const { city: selectedCity, units } = searchRequest;

  useEffect(() => {
    let ignore = false;

    const locationPromise = searchRequest.location
      ? Promise.resolve([searchRequest.location])
      : searchLocations(searchRequest.city);

    locationPromise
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
          units: searchRequest.units,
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
  }, [searchRequest]);

  function handleSearch(city: string, newUnits: Units): void {
    setSearchedCity(`${city} (${newUnits})`);

    if (city === selectedCity && newUnits === units && !searchRequest.location) {
      return;
    }

    setIsLoading(true);
    setWeather(null);
    setWeatherError('');
    setCurrentLocation(null);

    setSearchRequest({
      city,
      units: newUnits,
    });
  }

  function handleSavedCitySelect(location: SavedLocation): void {
    setSearchedCity(`${location.name} (${location.units})`);

    if (searchRequest.location?.id === Number(location.id) && units === location.units) {
      return;
    }

    setIsLoading(true);
    setWeather(null);
    setWeatherError('');
    setCurrentLocation(null);

    setSearchRequest({
      city: location.name,
      units: location.units,
      location: {
        id: Number(location.id),
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
      },
    });
  }

  function handleAddLocation(location: SavedLocation): void {
    setSavedLocations((prev) => {
      const exist = prev.some((city) => city.id === location.id);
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
                weather: {
                  tempC: normalizeTemperature(data.temperature, location.units),
                  code: data.weatherCode,
                  fetchedAt: Date.now(),
                },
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
        ? {
            tempC: normalizeTemperature(weather.temperature, units),
            code: weather.weatherCode,
            fetchedAt: Date.now(),
          }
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
