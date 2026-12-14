import { useState, useEffect } from 'react';
import type { Units } from '../../components/search-bar/SearchBar';
import { fetchWeather, type WeatherData } from '../../api/weather/weather';
import { searchLocations, type Location } from '../../api/geocoding/geocoding';
import type { SavedLocation } from '../../types/savedLocation';
import type { SearchRequest } from '../../types/SearchRequest';

export function useWeatherSearch() {
  const [searchedCity, setSearchedCity] = useState('');
  const [searchRequest, setSearchRequest] = useState<SearchRequest>({
    city: 'Berlin',
    units: 'metric',
  });

  const { city: selectedCity, units } = searchRequest;

  const request = useWeatherRequest(searchRequest);

  function handleSearch(city: string, newUnits: Units): void {
    setSearchedCity(`${city} (${newUnits})`);

    if (city === selectedCity && newUnits === units && !searchRequest.location) {
      return;
    }

    request.reset();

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

    request.reset();

    setSearchRequest(createLocationSearch(location));
  }

  return {
    searchedCity,
    selectedCity,
    units,
    weather: request.weather,
    weatherError: request.weatherError,
    isLoading: request.isLoading,
    currentLocation: request.currentLocation,
    handleSearch,
    handleSavedCitySelect,
  };
}

function useWeatherRequest(searchRequest: SearchRequest) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);

  useEffect(() => {
    let ignore = false;

    requestWeather(searchRequest, (location) => {
      if (!ignore) setCurrentLocation(location);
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

  function reset() {
    setIsLoading(true);
    setWeather(null);
    setWeatherError('');
    setCurrentLocation(null);
  }
  return { weather, weatherError, isLoading, currentLocation, reset };
}

function requestWeather(searchRequest: SearchRequest, onLocation: (location: Location) => void) {
  const locationPromise = searchRequest.location
    ? Promise.resolve([searchRequest.location])
    : searchLocations(searchRequest.city);

  return locationPromise
    .then((locations) => {
      const location = locations[0];

      if (!location) {
        throw new Error('Город не найден');
      }

      onLocation(location);

      return location;
    })
    .then((location) => {
      return fetchWeather({
        latitude: location.latitude,
        longitude: location.longitude,
        units: searchRequest.units,
      });
    });
}

function createLocationSearch(location: SavedLocation): SearchRequest {
  return {
    city: location.name,
    units: location.units,
    location: {
      id: Number(location.id),
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
    },
  };
}
