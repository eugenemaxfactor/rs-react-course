import './WeatherCard.css';

interface WeatherCardProps {
  city: string;
  temperature: string;
  description: string;
}

export function WeatherCard({ city, temperature, description }: WeatherCardProps) {
  return (
    <article className="weather-card">
      <h2>{city}</h2>
      <p className="weather-card-temperature">Температура: {temperature}</p>
      <p className="weather-card-description">{description}</p>
    </article>
  );
}
