import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation } from '../../types/savedLocation';

const baseLocation: SavedLocation = {
  id: 'berlin',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'idle',
};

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

describe('SavedLocationItem', () => {
  it('обновляет погоду сохранённого города после успешного запроса', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 21, weather_code: 1 },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const onWeatherUpdate = vi.fn();
    const city = { ...baseLocation, status: 'loading' as const };

    render(
      <SavedLocationItem
        city={city}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={onWeatherUpdate}
      />,
    );

    await waitFor(() => {
      expect(onWeatherUpdate).toHaveBeenCalledWith(
        'berlin',
        expect.objectContaining({
          status: 'success',
          weather: expect.objectContaining({
            tempC: 21,
            code: 1,
          }),
        }),
      );
    });

    const requestUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(requestUrl.searchParams.get('latitude')).toBe('52.52');
    expect(requestUrl.searchParams.get('longitude')).toBe('13.41');
    expect(requestUrl.searchParams.get('temperature_unit')).toBe('celsius');
  });

  it('shows loading and disables refresh while loading', () => {
    render(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'loading' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={() => {}}
      />,
    );

    expect(screen.getByText('Загрузка...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Обновить' })).toBeDisabled();
  });

  it('shows successful weather and calls item callbacks', () => {
    const onSelect = vi.fn();
    const onRemove = vi.fn();
    const onRefresh = vi.fn();
    const city: SavedLocation = {
      ...baseLocation,
      status: 'success',
      weather: { tempC: 20, code: 0, fetchedAt: 1 },
    };

    render(
      <SavedLocationItem
        city={city}
        onSelect={onSelect}
        onRemove={onRemove}
        onRefresh={onRefresh}
        onWeatherUpdate={() => {}}
      />,
    );

    expect(screen.getByText('Температура: 20 °C')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Berlin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    fireEvent.click(screen.getByRole('button', { name: 'Обновить' }));

    expect(onSelect).toHaveBeenCalledWith(city);
    expect(onRemove).toHaveBeenCalledWith('berlin');
    expect(onRefresh).toHaveBeenCalledWith(city);
  });

  it('shows an item error', () => {
    render(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'error', error: 'Ошибка обновления' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={() => {}}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Ошибка обновления');
  });

  it('stores an imperial API response as Celsius', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: { temperature_2m: 68, weather_code: 0 },
        }),
      }),
    );
    const onWeatherUpdate = vi.fn();

    render(
      <SavedLocationItem
        city={{ ...baseLocation, units: 'imperial', status: 'loading' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={onWeatherUpdate}
      />,
    );

    await waitFor(() => {
      expect(onWeatherUpdate).toHaveBeenCalledWith(
        'berlin',
        expect.objectContaining({
          status: 'success',
          weather: expect.objectContaining({ tempC: 20 }),
        }),
      );
    });
  });

  it('передаёт ошибку refetch в родительский компонент', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Сетевая ошибка')));
    const onWeatherUpdate = vi.fn();

    render(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'loading' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={onWeatherUpdate}
      />,
    );

    await waitFor(() => {
      expect(onWeatherUpdate).toHaveBeenCalledWith('berlin', {
        status: 'error',
        error: 'Не удалось обновить погоду',
      });
    });
  });

  it('игнорирует устаревший ответ после cleanup effect', async () => {
    const weatherRequest = createDeferred<Response>();
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(weatherRequest.promise));
    const onWeatherUpdate = vi.fn();
    const { rerender } = render(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'loading' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={onWeatherUpdate}
      />,
    );

    rerender(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'success', weather: { tempC: 20, code: 0, fetchedAt: 1 } }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={onWeatherUpdate}
      />,
    );

    weatherRequest.resolve(
      new Response(JSON.stringify({ current: { temperature_2m: 21, weather_code: 1 } })),
    );
    await weatherRequest.promise;

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onWeatherUpdate).not.toHaveBeenCalled();
  });
});
