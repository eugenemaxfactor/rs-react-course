import type { Location } from '../../api/geocoding/geocoding';
import type { WeatherData } from '../../api/weather/weather';
import type { Units } from '../../components/search-bar/SearchBar';
import type { SavedLocation } from '../../types/savedLocation';
import { normalizeTemperature } from '../temperature/temperature';

export function createSavedLocation(
  location: Location,
  weather: WeatherData | null,
  units: Units,
  fetchedAt: number,
): SavedLocation {
  return {
    id: String(location.id),
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    status: weather ? 'success' : 'idle',
    weather: weather
      ? {
          tempC: normalizeTemperature(weather.temperature, units),
          code: weather.weatherCode,
          fetchedAt,
        }
      : undefined,
  };
}
