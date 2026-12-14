import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T, restore: (value: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const storedValue = localStorage.getItem(key);

      if (storedValue === null) {
        return initialValue;
      }

      const parsedValue: unknown = JSON.parse(storedValue);

      return restore(parsedValue);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Если запись недоступна, состояние React продолжает работать.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
