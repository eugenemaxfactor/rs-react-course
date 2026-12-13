import { useState, useEffect } from 'react';
import type { Units } from '../../components/search-bar/SearchBar';
import { fetchWeather, type WeatherData } from '../../api/weather/weather';
import { searchLocations, type Location } from '../../api/geocoding/geocoding';
import type { SavedLocation } from '../../types/savedLocation';
import type { SearchRequest } from '../../types/SearchRequest';

export function useWeatherSearch() {
  const [searchedCity, setSearchedCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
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

  return {
    searchedCity,
    selectedCity,
    units,
    weather,
    weatherError,
    isLoading,
    currentLocation,
    handleSearch,
    handleSavedCitySelect,
  };
}
