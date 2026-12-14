import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from './App';
import { createDeferred } from './App.test-support';
it('игнорирует устаревший ответ сервера', async () => {
  // Arrange — подготовка

  const berlin = createDeferred<Response>();
  const warsaw = createDeferred<Response>();

  mockCityWeather(berlin.promise, warsaw.promise);

  // Act — действия

  render(<App />);

  await waitFor(() => {
    const requestedUrls = vi.mocked(fetch).mock.calls.map(([url]) => String(url));

    expect(requestedUrls).toContainEqual(expect.stringContaining('latitude=52.52'));
  });

  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Warsaw' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

  await waitFor(() => {
    const requestedUrls = vi.mocked(fetch).mock.calls.map(([url]) => String(url));

    expect(requestedUrls).toContainEqual(expect.stringContaining('latitude=52.2297'));
  });

  warsaw.resolve(weatherResponse(15, 0));

  expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();

  await act(async () => {
    berlin.resolve(weatherResponse(2, 3));

    await berlin.promise;
  });

  // Assert — проверка результата

  expect(screen.getByText('Температура: 15 °C')).toBeInTheDocument();

  expect(screen.queryByText('Температура: 2 °C')).not.toBeInTheDocument();
});

it('игнорирует устаревшую ошибку и не выключает loading актуального запроса', async () => {
  const firstWeather = createDeferred<Response>();
  const secondWeather = createDeferred<Response>();

  const requests = mockSequentialWeather(firstWeather.promise, secondWeather.promise);

  render(<App />);
  await waitFor(() => expect(requests.weatherCount).toBe(1));

  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Warsaw' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));
  await waitFor(() => expect(requests.weatherCount).toBe(2));

  await act(async () => {
    firstWeather.reject(new Error('Устаревшая ошибка'));
    await Promise.resolve();
  });

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByText('Температура: Загрузка...')).toBeInTheDocument();

  await act(async () => {
    secondWeather.resolve(weatherResponse(15, 0));
    await secondWeather.promise;
  });

  expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();
});
function mockCityWeather(berlin: Promise<Response>, warsaw: Promise<Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      const requestUrl = new URL(String(url));

      if (requestUrl.hostname === 'geocoding-api.open-meteo.com') {
        const city = requestUrl.searchParams.get('name');

        const location =
          city === 'Berlin'
            ? {
                id: 1,
                name: 'Berlin',
                latitude: 52.52,
                longitude: 13.41,
              }
            : {
                id: 2,
                name: 'Warsaw',
                latitude: 52.2297,
                longitude: 21.0122,
              };

        return Promise.resolve(new Response(JSON.stringify({ results: [location] })));
      }

      if (requestUrl.hostname === 'api.open-meteo.com') {
        const latitude = requestUrl.searchParams.get('latitude');

        if (latitude === '52.52') {
          return berlin;
        }

        if (latitude === '52.2297') {
          return warsaw;
        }
      }

      return Promise.reject(new Error('Unexpected request'));
    }),
  );
}

function mockSequentialWeather(first: Promise<Response>, second: Promise<Response>) {
  const requests = { weatherCount: 0 };
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      if (String(url).includes('geocoding-api.open-meteo.com')) {
        const city = new URL(String(url)).searchParams.get('name');
        const location =
          city === 'Warsaw'
            ? { id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 }
            : { id: 1, name: 'Berlin', latitude: 52.52, longitude: 13.41 };

        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ results: [location] }),
        });
      }

      requests.weatherCount += 1;
      return requests.weatherCount === 1 ? first : second;
    }),
  );

  return requests;
}

function weatherResponse(temperature: number, code: number): Response {
  return new Response(
    JSON.stringify({ current: { temperature_2m: temperature, weather_code: code } }),
  );
}
