interface City {
  name: string;
}

interface SavedLocationsProps {
  cities: City[];
  onSelect: (city: string) => void;
}

export function SavedLocations({ cities, onSelect }: SavedLocationsProps) {
  return (
    <section>
      <h2>Сохранённые города</h2>

      <ul>
        {cities.map((city) => (
          <li key={city.name}>
            <button type="button" onClick={() => onSelect(city.name)}>
              {city.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
