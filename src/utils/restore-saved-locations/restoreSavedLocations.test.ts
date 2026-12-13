import { expect, it } from 'vitest';
import type { SavedLocation } from '../../types/savedLocation';
import { restoreSavedLocations } from './restoreSavedLocations';

const city: SavedLocation = {
  id: '1',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'idle',
};
const weather = { tempC: 12, code: 3, fetchedAt: 1000 };

it('возвращает пустой массив, если данные не являются массивом', () => {
  for (const value of [null, undefined, 'cities', 42, {}]) {
    expect(restoreSavedLocations(value)).toEqual([]);
  }
});

it('сохраняет корректные города, погоду, единицы измерения и ошибки', () => {
  const locations: SavedLocation[] = [
    city,
    { ...city, id: '2', units: 'imperial', status: 'success', weather },
    { ...city, id: '3', status: 'error', error: 'Ошибка запроса', weather },
  ];

  expect(restoreSavedLocations(locations)).toEqual(locations);
  expect(restoreSavedLocations([])).toEqual([]);
});

it('исключает повреждённые записи, сохраняя корректные города в исходном порядке', () => {
  const secondCity = { ...city, id: '2', name: 'Warsaw' };

  expect(restoreSavedLocations([null, city, 'broken', {}, secondCity])).toEqual([city, secondCity]);
});

it('исключает город при отсутствии обязательного поля', () => {
  for (const field of ['id', 'name', 'latitude', 'longitude', 'units', 'status']) {
    const incomplete: Record<string, unknown> = { ...city };
    delete incomplete[field];

    expect(restoreSavedLocations([incomplete])).toEqual([]);
  }
});

it('исключает города с неправильными типами, координатами, единицами или статусом', () => {
  const invalidFields = [
    { id: 1 },
    { name: null },
    { latitude: '52.52' },
    { latitude: NaN },
    { latitude: Infinity },
    { latitude: -91 },
    { latitude: 91 },
    { longitude: '13.41' },
    { longitude: Infinity },
    { longitude: -181 },
    { longitude: 181 },
    { units: 'kelvin' },
    { status: 'pending' },
    { error: 123 },
  ];

  for (const fields of invalidFields) {
    expect(restoreSavedLocations([{ ...city, ...fields }])).toEqual([]);
  }
});

it('принимает граничные координаты и отсутствующие необязательные данные', () => {
  const locations = [
    { ...city, latitude: -90, longitude: -180 },
    { ...city, id: '2', latitude: 90, longitude: 180, weather: undefined, error: undefined },
  ];

  expect(restoreSavedLocations(locations)).toEqual(locations);
});

it('исключает город с повреждённым объектом погоды', () => {
  const invalidWeather = [
    null,
    'weather',
    {},
    { code: 3, fetchedAt: 1000 },
    { ...weather, tempC: '12' },
    { ...weather, tempC: Infinity },
    { tempC: 12, fetchedAt: 1000 },
    { ...weather, code: '3' },
    { ...weather, code: NaN },
    { tempC: 12, code: 3 },
    { ...weather, fetchedAt: '1000' },
    { ...weather, fetchedAt: Infinity },
  ];

  for (const invalid of invalidWeather) {
    expect(restoreSavedLocations([{ ...city, weather: invalid }])).toEqual([]);
  }
});

it('восстанавливает loading как success при наличии кешированной погоды', () => {
  const loadingCity = { ...city, status: 'loading', weather };

  expect(restoreSavedLocations([loadingCity])).toEqual([{ ...loadingCity, status: 'success' }]);
});

it('восстанавливает loading как idle, если погоды ещё нет', () => {
  expect(restoreSavedLocations([{ ...city, status: 'loading' }])).toEqual([city]);
});

it('не изменяет исходный массив и объекты при восстановлении статуса', () => {
  const loadingCity = { ...city, status: 'loading', weather };
  const original = [loadingCity];
  const snapshot = structuredClone(original);

  const restored = restoreSavedLocations(original);

  expect(original).toEqual(snapshot);
  expect(restored).not.toBe(original);
  expect(restored[0]?.status).toBe('success');
});
