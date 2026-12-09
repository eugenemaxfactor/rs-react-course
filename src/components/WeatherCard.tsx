interface WeatherCardProps {
  city: string;
  temperature: string;
  description: string;
}

export function WeatherCard({ city, temperature, description }: WeatherCardProps) {
  return (
    <article>
      <h2>{city}</h2>
      <p>Температура: {temperature}</p>
      <p>{description}</p>
    </article>
  );
}
