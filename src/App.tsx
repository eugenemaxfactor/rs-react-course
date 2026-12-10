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
import { searchLocations } from './api/geocoding';

const cities = [{ name: 'Berlin' }, { name: 'Warsaw' }, { name: 'Prague' }];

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
  useEffect(() => {
    let ignore = false;

    searchLocations(selectedCity)
      .then((locations) => {
        const location = locations[0];

        if (!location) {
          throw new Error('Город не найден');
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
      });

    return () => {
      ignore = true;
    };
  }, [selectedCity, units]);

  function handleSearch(city: string, units: Units) {
    setSelectedCity(city);
    setUnits(units);
    setSearchedCity(`${city} (${units})`);
  }

  function handleSavedCitySelect(city: string) {
    setSelectedCity(city);
    setUnits('metric');
    setSearchedCity(`${city} (metric)`);
  }

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      <WeatherCard
        city={selectedCity}
        temperature={weather ? `${weather?.temperature} ${temperatureUnit}` : 'Загрузка...'}
        description={weather ? getWeatherDescription(weather.weatherCode) : 'Загрузка...'}
      />
      {weatherError && <p role="alert">{weatherError}</p>}
      <SavedLocations cities={cities} onSelect={handleSavedCitySelect} />
      {searchedCity && <p>Выбранный город: {searchedCity}</p>}
    </main>
  );
}
