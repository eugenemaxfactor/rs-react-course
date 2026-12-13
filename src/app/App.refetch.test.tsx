import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => vi.unstubAllGlobals());

function deferredResponse() {
  let resolve!: (response: Response) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<Response>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function weatherResponse(temperature: number) {
  return new Response(
    JSON.stringify({ current: { temperature_2m: temperature, weather_code: 0 } }),
  );
}

async function prepareSavedCities() {
  const berlinRequest = deferredResponse();
  const warsawRequest = deferredResponse();
  const counts = { berlin: 0, warsaw: 0 };
  const fetchMock = vi.fn((url: string | URL) => {
    const request = new URL(String(url));
    if (request.hostname === 'geocoding-api.open-meteo.com') {
      const location =
        request.searchParams.get('name') === 'Berlin'
          ? { id: 1, name: 'Berlin', latitude: 52.52, longitude: 13.41 }
          : { id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 };
      return Promise.resolve(new Response(JSON.stringify({ results: [location] })));
    }
    if (request.hostname !== 'api.open-meteo.com') {
      throw new Error('Unexpected request');
    }
    const city = request.searchParams.get('latitude') === '52.52' ? 'berlin' : 'warsaw';
    counts[city] += 1;
    if (counts[city] === 1) return Promise.resolve(weatherResponse(city === 'berlin' ? 10 : 15));
    return city === 'berlin' ? berlinRequest.promise : warsawRequest.promise;
  });
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  await screen.findByText('Температура: 10 °C');
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
  fireEvent.change(screen.getByPlaceholderText('Введите город'), { target: { value: 'Warsaw' } });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));
  await screen.findByText('Температура: 15 °C');
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
  const items = screen.getAllByRole('listitem');
  const berlin = within(items[0]);
  const warsaw = within(items[1]);
  expect(berlin.getByRole('button', { name: 'Berlin' })).toBeInTheDocument();
  expect(warsaw.getByRole('button', { name: 'Warsaw' })).toBeInTheDocument();
  return { berlin, warsaw, berlinRequest, warsawRequest, counts };
}

it('обновляет Berlin через App, сохраняя данные Warsaw и не повторяя запрос', async () => {
  const { berlin, warsaw, berlinRequest, counts } = await prepareSavedCities();
  const refresh = berlin.getByRole('button', { name: 'Обновить' });
  fireEvent.click(refresh);
  expect(berlin.getByText('Загрузка...')).toBeInTheDocument();
  expect(refresh).toBeDisabled();
  fireEvent.click(refresh);
  expect(warsaw.getByText('Температура: 15 °C')).toBeInTheDocument();
  await act(async () => {
    berlinRequest.resolve(weatherResponse(21));
    await berlinRequest.promise;
  });
  expect(berlin.getByText('Температура: 21 °C')).toBeInTheDocument();
  expect(refresh).toBeEnabled();
  expect(warsaw.getByText('Температура: 15 °C')).toBeInTheDocument();
  expect(counts).toEqual({ berlin: 2, warsaw: 1 });
});

it('независимо завершает параллельные запросы двух городов в обратном порядке', async () => {
  const { berlin, warsaw, berlinRequest, warsawRequest, counts } = await prepareSavedCities();
  fireEvent.click(berlin.getByRole('button', { name: 'Обновить' }));
  fireEvent.click(warsaw.getByRole('button', { name: 'Обновить' }));
  await act(async () => {
    warsawRequest.resolve(weatherResponse(25));
    await warsawRequest.promise;
  });
  expect(warsaw.getByText('Температура: 25 °C')).toBeInTheDocument();
  expect(berlin.getByText('Загрузка...')).toBeInTheDocument();
  await act(async () => {
    berlinRequest.resolve(weatherResponse(20));
    await berlinRequest.promise;
  });
  expect(berlin.getByText('Температура: 20 °C')).toBeInTheDocument();
  expect(warsaw.getByText('Температура: 25 °C')).toBeInTheDocument();
  expect(counts).toEqual({ berlin: 2, warsaw: 2 });
});

it('показывает ошибку только у обновляемого города и не запускает повторный запрос', async () => {
  const { berlin, warsaw, berlinRequest, counts } = await prepareSavedCities();
  fireEvent.click(berlin.getByRole('button', { name: 'Обновить' }));
  await act(async () => {
    berlinRequest.reject(new Error('Network error'));
    await berlinRequest.promise.catch(() => {});
  });
  expect(berlin.getByRole('alert')).toHaveTextContent('Не удалось обновить погоду');
  expect(berlin.getByRole('button', { name: 'Обновить' })).toBeEnabled();
  expect(warsaw.queryByRole('alert')).not.toBeInTheDocument();
  expect(warsaw.getByText('Температура: 15 °C')).toBeInTheDocument();
  expect(counts).toEqual({ berlin: 2, warsaw: 1 });
});
