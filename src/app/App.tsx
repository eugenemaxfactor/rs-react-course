/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import './App.css';
import { useWeatherSearch } from '../hooks/use-weather-search/useWeatherSearch';
import { SearchBar } from '../components/search-bar/SearchBar';
import { WeatherCard } from '../components/weather-card/WeatherCard';
import { SavedLocations } from '../components/saved-locations/SavedLocations';
import { createSavedLocation } from '../utils/create-saved-location/createSavedLocation';
import { getWeatherDescription } from '../utils/weather/weather';
import type { WeatherData } from '../api/weather/weather';
import type { Units } from '../components/search-bar/SearchBar';
import { useSavedLocations } from '../hooks/use-saved-locations/useSavedLocations';
import { ErrorTestButton } from '../components/error-boundary/ErrorTestButton';

export function App() {
  const {
    searchedCity,
    selectedCity,
    units,
    weather,
    weatherError,
    isLoading,
    currentLocation,
    handleSearch,
    handleSavedCitySelect,
  } = useWeatherSearch();
  const saved = useSavedLocations();

  function handleSaveCurrentLocation(): void {
    if (!currentLocation) return;

    saved.handleAddLocation(createSavedLocation(currentLocation, weather, units, Date.now()));
  }

  const { temperature, description } = getWeatherDisplay(weather, units, isLoading);

  return (
    <main className="app">
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      <WeatherCard city={selectedCity} temperature={temperature} description={description} />
      {weatherError && <p role="alert">{weatherError}</p>}
      {currentLocation && !isLoading && !weatherError && (
        <button
          className="button-primary app-save"
          type="button"
          onClick={handleSaveCurrentLocation}
        >
          Сохранить текущий город
        </button>
      )}
      <SavedLocations
        cities={saved.savedLocations}
        onSelect={handleSavedCitySelect}
        onRemove={saved.handleRemoveLocation}
        onRefresh={saved.handleRefreshLocation}
        onWeatherUpdate={saved.handleRefreshResult}
      />
      {searchedCity && <p className="app-selection">Выбранный город: {searchedCity}</p>}

      <ErrorTestButton />
    </main>
  );
}

function getWeatherDisplay(weather: WeatherData | null, units: Units, isLoading: boolean) {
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

  return { temperature, description };
}
