import { describe, expect, it } from 'vitest';
import { getWeatherDescription } from './weather';

describe('getWeatherDescription', () => {
  it('describes supported weather codes', () => {
    expect(getWeatherDescription(0)).toBe('Ясно');
    expect(getWeatherDescription(1)).toBe('Преимущественно ясно');
    expect(getWeatherDescription(2)).toBe('Переменная облачность');
    expect(getWeatherDescription(3)).toBe('Пасмурно');
  });

  it('uses a fallback for an unknown code', () => {
    expect(getWeatherDescription(99)).toBe('Неизвестная погода');
  });
});
