import { afterEach, beforeEach, vi } from 'vitest';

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
          json: () =>
            Promise.resolve({
              results: [
                {
                  id: 1,
                  name: 'Berlin',
                  latitude: 52.52,
                  longitude: 13.41,
                },
              ],
            }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            current: {
              temperature_2m: 2,
              weather_code: 3,
            },
          }),
      });
    }),
  );
});

export function createDeferred<T>() {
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

export interface MockWeatherResponse {
  ok: boolean;
  json: () => Promise<{
    current: { temperature_2m: number; weather_code: number };
  }>;
}
