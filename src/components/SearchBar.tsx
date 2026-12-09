import { useState, type FormEvent } from 'react';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export type Units = 'metric' | 'imperial';

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedCity = city.trim();

    if (trimmedCity) {
      onSearch(trimmedCity, units);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Поиск города</h2>

      <input
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Введите город"
      />

      <label>
        Единицы измерения
        <select value={units} onChange={(event) => setUnits(event.target.value as Units)}>
          <option value="metric">Метрические (°C)</option>
          <option value="imperial">Имперские (°F)</option>
        </select>
      </label>

      <button type="submit">Найти</button>
    </form>
  );
}
