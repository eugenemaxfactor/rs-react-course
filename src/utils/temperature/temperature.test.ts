import { describe, expect, it } from 'vitest';
import { formatTemperature, normalizeTemperature, toCelsius, toFahrenheit } from './temperature';

describe('temperature helpers', () => {
  it('converts Celsius and Fahrenheit', () => {
    expect(toCelsius(32)).toBe(0);
    expect(toFahrenheit(0)).toBe(32);
  });

  it('normalizes imperial data to Celsius', () => {
    expect(normalizeTemperature(68, 'imperial')).toBe(20);
    expect(normalizeTemperature(20, 'metric')).toBe(20);
  });

  it('formats a stored temperature for selected units', () => {
    expect(formatTemperature(20, 'metric')).toBe('20 °C');
    expect(formatTemperature(20, 'imperial')).toBe('68 °F');
  });
});
