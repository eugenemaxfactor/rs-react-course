export interface WeatherData {
  temperature: number;
  weatherCode: number;
}

interface WeatherCoordinates {
  latitude: number;
  longitude: number;
  units: 'metric' | 'imperial';
}

interface WeatherApiResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

export async function fetchWeather({
  latitude,
  longitude,
  units,
}: WeatherCoordinates): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');

  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('temperature_unit', units === 'imperial' ? 'fahrenheit' : 'celsius');
  url.searchParams.set('current', 'temperature_2m,weather_code');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Не удалось получить погоду');
  }

  const data = (await response.json()) as WeatherApiResponse;

  if (data.current?.temperature_2m === undefined || data.current.weather_code === undefined) {
    throw new Error('Ответ API не содержит данных о погоде');
  }

  return {
    temperature: data.current.temperature_2m,
    weatherCode: data.current.weather_code,
  };
}
