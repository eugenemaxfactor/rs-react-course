import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocations } from './SavedLocations';

describe('SavedLocations', () => {
  it('показывает список сохранённых городов', () => {
    const cities = [
      {
        id: '1',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric' as const,
        status: 'idle' as const,
      },
      {
        id: '2',
        name: 'Warsaw',
        latitude: 52.23,
        longitude: 21.01,
        units: 'metric' as const,
        status: 'idle' as const,
      },
      {
        id: '3',
        name: 'Prague',
        latitude: 50.07,
        longitude: 14.43,
        units: 'metric' as const,
        status: 'idle' as const,
      },
    ];

    render(
      <SavedLocations
        cities={cities}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={() => {}}
      />,
    );

    expect(
      screen.getByRole('heading', {
        name: 'Сохранённые города',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Berlin',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Warsaw',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Prague',
      }),
    ).toBeInTheDocument();
  });

  it('вызывает onSelect при выборе города', () => {
    const cities = [
      {
        id: '1',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric' as const,
        status: 'idle' as const,
      },
      {
        id: '2',
        name: 'Warsaw',
        latitude: 52.23,
        longitude: 21.01,
        units: 'metric' as const,
        status: 'idle' as const,
      },
      {
        id: '3',
        name: 'Prague',
        latitude: 50.07,
        longitude: 14.43,
        units: 'metric' as const,
        status: 'idle' as const,
      },
    ];

    const onSelect = vi.fn();

    render(
      <SavedLocations
        cities={cities}
        onSelect={onSelect}
        onRemove={() => {}}
        onRefresh={() => {}}
        onWeatherUpdate={() => {}}
      />,
    );

    const berlinButton = screen.getByRole('button', {
      name: 'Berlin',
    });

    fireEvent.click(berlinButton);

    expect(onSelect).toHaveBeenCalledWith(cities[0]);
  });

  it('вызывает обработчики удаления и обновления', () => {
    const city = {
      id: '1',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric' as const,
      status: 'idle' as const,
    };
    const onRemove = vi.fn();
    const onRefresh = vi.fn();

    render(
      <SavedLocations
        cities={[city]}
        onSelect={() => {}}
        onRemove={onRemove}
        onRefresh={onRefresh}
        onWeatherUpdate={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    fireEvent.click(screen.getByRole('button', { name: 'Обновить' }));

    expect(onRemove).toHaveBeenCalledWith('1');
    expect(onRefresh).toHaveBeenCalledWith(city);
  });
});
