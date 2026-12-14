import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from './App';
import { createDeferred, type MockWeatherResponse } from './App.test-support';
it('завершает загрузку при ошибке запроса', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Сетевая ошибка')));

  render(<App />);

  await screen.findByRole('alert');

  expect(screen.getByText('Температура: -')).toBeInTheDocument();
  expect(screen.getByText('Не удалось загрузить погоду')).toBeInTheDocument();
  expect(screen.queryByText('Температура: Загрузка...')).not.toBeInTheDocument();
});

it('сбрасывает предыдущую ошибку при новом запросе', async () => {
  let shouldFail = true;

  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      if (String(url).includes('geocoding-api.open-meteo.com')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              results: [{ id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 }],
            }),
        });
      }

      if (shouldFail) {
        return Promise.reject(new Error('Сетевая ошибка'));
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ current: { temperature_2m: 15, weather_code: 0 } }),
      });
    }),
  );

  render(<App />);
  await screen.findByRole('alert');

  shouldFail = false;
  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Warsaw' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();
});

it('не запускает новый запрос при повторном выборе того же города и units', async () => {
  render(<App />);
  await screen.findByText('Температура: 2 °C');

  const fetchMock = vi.mocked(fetch);
  const callsBeforeRepeat = fetchMock.mock.calls.length;

  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Berlin' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

  expect(fetchMock.mock.calls).toHaveLength(callsBeforeRepeat);
  expect(screen.getByText('Температура: 2 °C')).toBeInTheDocument();
});

it('повторно загружает погоду и меняет единицы при выборе imperial', async () => {
  render(<App />);
  await screen.findByText('Температура: 2 °C');

  fireEvent.change(screen.getByRole('combobox', { name: 'Единицы измерения' }), {
    target: { value: 'imperial' },
  });
  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Berlin' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

  expect(await screen.findByText('Температура: 2 °F')).toBeInTheDocument();

  const requests = vi.mocked(fetch).mock.calls.map(([url]) => String(url));
  expect(requests).toContainEqual(expect.stringContaining('temperature_unit=fahrenheit'));
});

it('не показывает старые данные во время нового запроса', async () => {
  const weather = createDeferred<MockWeatherResponse>();

  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      if (String(url).includes('geocoding-api.open-meteo.com')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              results: [{ id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 }],
            }),
        });
      }

      return weather.promise;
    }),
  );

  render(<App />);
  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Warsaw' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

  expect(screen.getByText('Температура: Загрузка...')).toBeInTheDocument();
  expect(screen.queryByText('Температура: 2 °C')).not.toBeInTheDocument();

  await act(async () => {
    weather.resolve({
      ok: true,
      json: () => Promise.resolve({ current: { temperature_2m: 15, weather_code: 0 } }),
    });
    await weather.promise;
  });

  expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();
});
