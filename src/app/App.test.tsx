import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from './App';
import './App.test-support';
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

  expect(screen.queryByRole('button', { name: 'Berlin' })).not.toBeInTheDocument();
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

  fireEvent.change(screen.getByPlaceholderText('Введите город'), {
    target: { value: 'Warsaw' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Найти' }));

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
it('сохраняет текущий город только один раз и удаляет сохранённый город', async () => {
  render(<App />);

  await screen.findByText('Температура: 2 °C');

  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить текущий город' }));
  expect(screen.getAllByRole('button', { name: 'Berlin' })).toHaveLength(1);

  fireEvent.click(screen.getAllByRole('button', { name: 'Удалить' })[0]);
  expect(screen.queryByRole('button', { name: 'Berlin' })).not.toBeInTheDocument();
});
