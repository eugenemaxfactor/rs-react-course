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

    expect(
      await screen.findByRole('button', {
        name: 'Berlin',
      }),
    ).toBeInTheDocument();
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

    const warsawButton = screen.getByRole('button', {
      name: 'Warsaw',
    });

    fireEvent.click(warsawButton);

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

    fireEvent.click(screen.getByRole('button', { name: 'Warsaw' }));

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
});
