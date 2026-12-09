import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SavedLocations } from './SavedLocations';

describe('SavedLocations', () => {
  it('показывает список сохранённых городов', () => {
    const cities = [{ name: 'Berlin' }, { name: 'Warsaw' }, { name: 'Prague' }];

    render(<SavedLocations cities={cities} onSelect={() => {}} />);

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
    const cities = [{ name: 'Berlin' }, { name: 'Warsaw' }, { name: 'Prague' }];

    const onSelect = vi.fn();

    render(<SavedLocations cities={cities} onSelect={onSelect} />);

    const berlinButton = screen.getByRole('button', {
      name: 'Berlin',
    });

    fireEvent.click(berlinButton);

    expect(onSelect).toHaveBeenCalledWith('Berlin');
  });
});
