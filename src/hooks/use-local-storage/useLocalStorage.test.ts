import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

afterEach(() => {
  vi.restoreAllMocks();
});

function restoreNumber(value: unknown): number {
  return typeof value === 'number' ? value : 0;
}

function restoreWithError(): number {
  throw new Error('Cannot restore');
}

it('использует и сохраняет начальное значение, когда записи нет', () => {
  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  expect(result.current[0]).toBe(5);
  expect(localStorage.getItem('counter')).toBe('5');
});

it('восстанавливает сохранённое значение вместо начального', () => {
  localStorage.setItem('counter', '12');

  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  expect(result.current[0]).toBe(12);
});

it('применяет переданную функцию восстановления к прочитанным данным', () => {
  localStorage.setItem('counter', JSON.stringify('не число'));

  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  expect(result.current[0]).toBe(0);
  expect(localStorage.getItem('counter')).toBe('0');
});

it('записывает новое значение и обновление на основе предыдущего состояния', () => {
  const { result } = renderHook(() => useLocalStorage('counter', 0, restoreNumber));

  act(() => {
    result.current[1](10);
  });
  expect(result.current[0]).toBe(10);
  expect(localStorage.getItem('counter')).toBe('10');

  act(() => {
    result.current[1]((previous) => previous + 1);
  });
  expect(result.current[0]).toBe(11);
  expect(localStorage.getItem('counter')).toBe('11');
});

it('сохраняет значение после размонтирования и восстанавливает при новом запуске', () => {
  const first = renderHook(() => useLocalStorage('counter', 0, restoreNumber));
  act(() => {
    first.result.current[1](7);
  });
  first.unmount();

  const second = renderHook(() => useLocalStorage('counter', 0, restoreNumber));

  expect(second.result.current[0]).toBe(7);
});

it('использует начальное значение при повреждённом JSON', () => {
  localStorage.setItem('counter', '{broken');

  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  expect(result.current[0]).toBe(5);
});

it('использует начальное значение, если чтение хранилища недоступно', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });

  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  expect(result.current[0]).toBe(5);
});

it('использует начальное значение, если функция восстановления выбросила ошибку', () => {
  localStorage.setItem('counter', '12');
  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreWithError));

  expect(result.current[0]).toBe(5);
});

it('позволяет менять состояние, даже если запись в хранилище недоступна', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage full');
  });
  const { result } = renderHook(() => useLocalStorage('counter', 5, restoreNumber));

  act(() => {
    result.current[1](8);
  });

  expect(result.current[0]).toBe(8);
  expect(localStorage.getItem('counter')).toBeNull();
});
