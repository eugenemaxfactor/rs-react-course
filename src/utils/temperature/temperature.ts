import type { Units } from '../../components/search-bar/SearchBar';

export function toCelsius(temperature: number): number {
  return ((temperature - 32) * 5) / 9;
}

export function toFahrenheit(temperature: number): number {
  return (temperature * 9) / 5 + 32;
}

export function normalizeTemperature(temperature: number, units: Units): number {
  if (units === 'imperial') {
    return toCelsius(temperature);
  }

  return temperature;
}

export function formatTemperature(temperature: number, units: Units): string {
  if (units === 'imperial') {
    const temp = toFahrenheit(temperature);
    return `${temp} °F`;
  }

  return `${temperature} °C`;
}
