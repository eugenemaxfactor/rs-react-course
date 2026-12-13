import { useState, type FormEvent } from 'react';
import './SearchBar.css';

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
    <form className="search-bar" onSubmit={handleSubmit}>
      <h2>Поиск города</h2>

      <label>
        Город
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Введите город"
        />
      </label>

      <label>
        Единицы измерения
        <select value={units} onChange={(event) => setUnits(event.target.value as Units)}>
          <option value="metric">Метрические (°C)</option>
          <option value="imperial">Имперские (°F)</option>
        </select>
      </label>

      <button className="button-primary" type="submit">
        Найти
      </button>
    </form>
  );
}
