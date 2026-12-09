import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

afterEach(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 12.5,
          weather_code: 3,
        },
      }),
    }),
  );
});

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
});
