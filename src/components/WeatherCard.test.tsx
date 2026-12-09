import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('показывает данные о погоде', () => {
    render(<WeatherCard city="Berlin" temperature="12 °C" description="Облачно" />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('Температура: 12 °C')).toBeInTheDocument();
    expect(screen.getByText('Облачно')).toBeInTheDocument();
  });
});
