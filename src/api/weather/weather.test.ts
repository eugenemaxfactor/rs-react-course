import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather } from './weather';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchWeather', () => {
  it('возвращает данные о погоде', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 12.5,
          weather_code: 3,
        },
      }),
    });

    const result = await fetchWeather({
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
    });

    expect(result.temperature).toBe(12.5);
    expect(result.weatherCode).toBe(3);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [requestUrl] = fetchMock.mock.calls[0] as [URL];
    expect(requestUrl.searchParams.get('latitude')).toBe('52.52');
    expect(requestUrl.searchParams.get('longitude')).toBe('13.41');
    expect(requestUrl.searchParams.get('current')).toBe('temperature_2m,weather_code');
    expect(requestUrl.searchParams.get('temperature_unit')).toBe('celsius');
  });

  it('выбрасывает ошибку при неуспешном ответе', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue({
      ok: false,
    });

    await expect(
      fetchWeather({
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
      }),
    ).rejects.toThrow('Не удалось получить погоду');
  });

  it('выбрасывает ошибку, если в ответе нет данных о погоде', async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });

    await expect(
      fetchWeather({
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
      }),
    ).rejects.toThrow('Ответ API не содержит данных о погоде');
  });
});
