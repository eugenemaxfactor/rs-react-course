import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string | URL) => {
      if (String(url).includes('geocoding-api.open-meteo.com')) {
        return Promise.resolve({
          ok: true,
          json: async () => {
            return {
              results: [
                {
                  id: 1,
                  name: 'Berlin',
                  latitude: 52.52,
                  longitude: 13.41,
                },
              ],
            };
          },
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => {
          return {
            current: {
              temperature_2m: 2,
              weather_code: 3,
            },
          };
        },
      });
    }),
  );
});

function createDeferred<T>() {
  let resolvePromise!: (value: T) => void;
  let rejectPromise!: (reason: unknown) => void;

  const promise = new Promise<T>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  return {
    promise,
    resolve: resolvePromise,
    reject: rejectPromise,
  };
}

interface MockWeatherResponse {
  ok: boolean;
  json: () => Promise<{
    current: { temperature_2m: number; weather_code: number };
  }>;
}

describe('App', () => {
  it('отображает главный заголовок', async () => {
    render(<App />);

    expect(
      await screen.findByRole('heading', {
        name: /weather dashboard/iu,
      }),
    ).toBeInTheDocument();
  });

  it('отображает основные элементы приложения', async () => {
    render(<App />);

    expect(
      await screen.findByRole('heading', {
        name: /Поиск города/iu,
      }),
    ).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: 'Berlin' })).not.toBeInTheDocument();
  });

  it('после поиска показывает выбранный город', async () => {
    render(<App />);

    await screen.findByRole('heading', {
      name: /weather dashboard/iu,
    });

    const input = screen.getByPlaceholderText('Введите город');
    const searchButton = screen.getByRole('button', {
      name: 'Найти',
    });

    fireEvent.change(input, {
      target: {
        value: 'Berlin',
      },
    });

    fireEvent.click(searchButton);

    expect(screen.getByText('Выбранный город: Berlin (metric)')).toBeInTheDocument();
  });

  it('при выборе сохранённого города обновляет карточку', async () => {
    render(<App />);

    await screen.findByRole('heading', {
      name: /weather dashboard/iu,
    });

    fireEvent.change(screen.getByPlaceholderText('Введите город'), {
      target: { value: 'Warsaw' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

    expect(
      screen.getByRole('heading', {
        name: 'Warsaw',
        level: 2,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('Выбранный город: Warsaw (metric)')).toBeInTheDocument();
  });

  it('показывает ошибку, если погоду не удалось загрузить', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Сетевая ошибка')));

    render(<App />);
    const errorMessage = await screen.findByRole('alert');
    expect(errorMessage).toHaveTextContent('Не удалось загрузить погоду');
  });

  it('показывает состояние загрузки, пока запрос выполняется', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );

    render(<App />);

    expect(screen.getByText('Температура: Загрузка...')).toBeInTheDocument();

    expect(screen.getByText('Загрузка...')).toBeInTheDocument();
  });

  it('отображает температуру после успешного запроса', async () => {
    render(<App />);
    const temperature = await screen.findByText('Температура: 2 °C');
    expect(temperature).toBeInTheDocument();
  });

  it('игнорирует устаревший ответ сервера', async () => {
    // Arrange — подготовка

    const berlin = createDeferred<Response>();
    const warsaw = createDeferred<Response>();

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
            return berlin.promise;
          }

          if (latitude === '52.2297') {
            return warsaw.promise;
          }
        }

        return Promise.reject(new Error('Unexpected request'));
      }),
    );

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

    warsaw.resolve(
      new Response(
        JSON.stringify({
          current: {
            temperature_2m: 15,
            weather_code: 0,
          },
        }),
      ),
    );

    expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();

    await act(async () => {
      berlin.resolve(
        new Response(
          JSON.stringify({
            current: {
              temperature_2m: 2,
              weather_code: 3,
            },
          }),
        ),
      );

      await berlin.promise;
    });

    // Assert — проверка результата

    expect(screen.getByText('Температура: 15 °C')).toBeInTheDocument();

    expect(screen.queryByText('Температура: 2 °C')).not.toBeInTheDocument();
  });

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
            json: async () => ({
              results: [{ id: 2, name: 'Warsaw', latitude: 52.23, longitude: 21.01 }],
            }),
          });
        }

        if (shouldFail) {
          return Promise.reject(new Error('Сетевая ошибка'));
        }

        return Promise.resolve({
          ok: true,
          json: async () => ({ current: { temperature_2m: 15, weather_code: 0 } }),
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
            json: async () => ({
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
        json: async () => ({ current: { temperature_2m: 15, weather_code: 0 } }),
      });
      await weather.promise;
    });

    expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();
  });

  it('игнорирует устаревшую ошибку и не выключает loading актуального запроса', async () => {
    const firstWeather = createDeferred<Response>();
    const secondWeather = createDeferred<Response>();
    let weatherRequestCount = 0;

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
            json: async () => ({ results: [location] }),
          });
        }

        weatherRequestCount += 1;
        return weatherRequestCount === 1 ? firstWeather.promise : secondWeather.promise;
      }),
    );

    render(<App />);
    await waitFor(() => expect(weatherRequestCount).toBe(1));

    fireEvent.change(screen.getByPlaceholderText('Введите город'), {
      target: { value: 'Warsaw' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Найти' }));
    await waitFor(() => expect(weatherRequestCount).toBe(2));

    await act(async () => {
      firstWeather.reject(new Error('Устаревшая ошибка'));
      await Promise.resolve();
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Температура: Загрузка...')).toBeInTheDocument();

    await act(async () => {
      secondWeather.resolve(
        new Response(JSON.stringify({ current: { temperature_2m: 15, weather_code: 0 } })),
      );
      await secondWeather.promise;
    });

    expect(await screen.findByText('Температура: 15 °C')).toBeInTheDocument();
  });

  it('сохраняет текущий город только один раз и удаляет сохранённый город', async () => {
    render(<App />);

    await screen.findByText('Температура: 2 °C');

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
    expect(screen.getAllByRole('button', { name: 'Berlin' })).toHaveLength(1);

    fireEvent.click(screen.getAllByRole('button', { name: 'Удалить' })[0]);
    expect(screen.queryByRole('button', { name: 'Berlin' })).not.toBeInTheDocument();
  });
});
