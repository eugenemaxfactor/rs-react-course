import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from './App';
import type { SavedLocation } from '../types/savedLocation';

const savedCity: SavedLocation = {
  id: '2',
  name: 'Warsaw',
  latitude: 52.23,
  longitude: 21.01,
  units: 'imperial',
  status: 'success',
  weather: { tempC: 20, code: 0, fetchedAt: 1000 },
};

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      const request = new URL(String(url));
      if (request.hostname === 'geocoding-api.open-meteo.com') {
        const location =
          request.searchParams.get('name') === 'Warsaw'
            ? { id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 }
            : { id: 1, name: 'Berlin', latitude: 52.52, longitude: 13.41 };
        return Promise.resolve(new Response(JSON.stringify({ results: [location] })));
      }
      if (request.hostname !== 'api.open-meteo.com') {
        throw new Error('Unexpected request');
      }
      const temperature = request.searchParams.get('temperature_unit') === 'fahrenheit' ? 68 : 10;
      return Promise.resolve(
        new Response(
          JSON.stringify({
            current: { temperature_2m: temperature, weather_code: 0 },
          }),
        ),
      );
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function waitForInitialWeather() {
  await screen.findByRole('button', { name: 'Сохранить текущий город' });
}

it('сохраняет найденный город с погодой и единицами и восстанавливает его при новом запуске App', async () => {
  const first = render(<App />);
  await waitForInitialWeather();
  fireEvent.change(screen.getByPlaceholderText('Введите город'), { target: { value: 'Warsaw' } });
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'imperial' } });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));
  await screen.findByText('Температура: 68 °F');
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));

  expect(JSON.parse(localStorage.getItem('saved-locations') ?? 'null')).toEqual([
    { ...savedCity, weather: { ...savedCity.weather, fetchedAt: expect.any(Number) } },
  ]);
  first.unmount();
  render(<App />);
  await waitForInitialWeather();

  const item = within(screen.getByRole('listitem'));
  expect(item.getByRole('button', { name: 'Warsaw' })).toBeInTheDocument();
  expect(item.getByText('Температура: 68 °F')).toBeInTheDocument();
  expect(item.getByText('Ясно')).toBeInTheDocument();
});

it('сохраняет удаление города и не возвращает его при новом запуске App', async () => {
  localStorage.setItem('saved-locations', JSON.stringify([savedCity]));
  const first = render(<App />);
  await waitForInitialWeather();
  fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  expect(localStorage.getItem('saved-locations')).toBe('[]');

  first.unmount();
  render(<App />);
  await waitForInitialWeather();
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
});

it('восстанавливает loading без автоматического refetch: с погодой success, без погоды idle', async () => {
  const withoutWeather = { ...savedCity, id: '3', name: 'Prague', weather: undefined };
  localStorage.setItem(
    'saved-locations',
    JSON.stringify([
      { ...savedCity, status: 'loading' },
      { ...withoutWeather, status: 'loading' },
    ]),
  );

  render(<App />);
  await waitForInitialWeather();

  const [warsaw, prague] = screen.getAllByRole('listitem');
  expect(within(warsaw).getByText('Температура: 68 °F')).toBeInTheDocument();
  expect(within(prague).getByText('Нет данных о погоде')).toBeInTheDocument();
  expect(within(warsaw).getByRole('button', { name: 'Обновить' })).toBeEnabled();
  expect(within(prague).getByRole('button', { name: 'Обновить' })).toBeEnabled();
  expect(JSON.parse(localStorage.getItem('saved-locations') ?? 'null')).toEqual([
    savedCity,
    { ...withoutWeather, status: 'idle' },
  ]);
  // Только геокодирование и погода основной карточки Berlin.
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('сохраняет корректный город из смешанных данных и отбрасывает повреждённую запись', async () => {
  localStorage.setItem('saved-locations', JSON.stringify([null, savedCity, { name: 'Broken' }]));
  render(<App />);
  await waitForInitialWeather();

  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Warsaw' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('saved-locations') ?? 'null')).toEqual([savedCity]);
});

it('при повреждённом JSON открывает пустой список и позволяет сохранить новый город', async () => {
  localStorage.setItem('saved-locations', '{broken');
  render(<App />);
  await waitForInitialWeather();
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
  expect(
    within(screen.getByRole('listitem')).getByRole('button', { name: 'Berlin' }),
  ).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('saved-locations') ?? 'null')).toEqual([
    expect.objectContaining({ id: '1', name: 'Berlin', status: 'success' }),
  ]);
});
