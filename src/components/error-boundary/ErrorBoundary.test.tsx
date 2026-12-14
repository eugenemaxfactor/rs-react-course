import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTestButton } from './ErrorTestButton';

afterEach(() => {
  vi.restoreAllMocks();
});

it('показывает вложенное содержимое, когда ошибки нет', () => {
  render(
    <ErrorBoundary>
      <p>Приложение работает</p>
    </ErrorBoundary>,
  );

  expect(screen.getByText('Приложение работает')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('показывает сообщение об ошибке после нажатия тестовой кнопки', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  render(
    <ErrorBoundary>
      <ErrorTestButton />
    </ErrorBoundary>,
  );

  const button = screen.getByRole('button', {
    name: 'Проверить Error Boundary',
  });

  fireEvent.click(button);

  expect(screen.getByRole('alert')).toHaveTextContent('Не удалось отобразить приложение');

  expect(
    screen.queryByRole('button', { name: 'Проверить Error Boundary' }),
  ).not.toBeInTheDocument();

  expect(consoleError).toHaveBeenCalledWith(
    'Ошибка отображения приложения:',
    expect.any(Error),
    expect.any(String),
  );
});
