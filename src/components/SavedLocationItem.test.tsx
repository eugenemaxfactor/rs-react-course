import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation } from '../types/savedLocation';

const baseLocation: SavedLocation = {
  id: 'berlin',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'idle',
};

describe('SavedLocationItem', () => {
  it('shows loading and disables refresh while loading', () => {
    render(
      <SavedLocationItem
        city={{ ...baseLocation, status: 'loading' }}
        onSelect={() => {}}
        onRemove={() => {}}
        onRefresh={() => {}}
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
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Ошибка обновления');
  });
});
