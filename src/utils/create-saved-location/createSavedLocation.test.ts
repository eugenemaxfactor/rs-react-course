import { expect, it } from 'vitest';
import { createSavedLocation } from './createSavedLocation';

const location = { id: 1, name: 'Berlin', latitude: 52.52, longitude: 13.41 };

it('создаёт сохранённый город с погодой в Celsius и строковым ID', () => {
  expect(
    createSavedLocation(location, { temperature: 20, weatherCode: 3 }, 'metric', 1000),
  ).toEqual({
    ...location,
    id: '1',
    units: 'metric',
    status: 'success',
    weather: { tempC: 20, code: 3, fetchedAt: 1000 },
  });
});

it('преобразует Fahrenheit в Celsius, сохраняя imperial для отображения', () => {
  const weather = { temperature: 68, weatherCode: 0 };
  const result = createSavedLocation(location, weather, 'imperial', 2000);

  expect(result.units).toBe('imperial');
  expect(result.weather).toEqual({ tempC: 20, code: 0, fetchedAt: 2000 });
  expect(weather.temperature).toBe(68);
  expect(location.id).toBe(1);
});

it('создаёт город со статусом idle, когда погоды нет', () => {
  expect(createSavedLocation(location, null, 'metric', 1000)).toEqual({
    ...location,
    id: '1',
    units: 'metric',
    status: 'idle',
    weather: undefined,
  });
});
