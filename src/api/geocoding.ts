export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

interface GeocodingResponse {
  results?: Location[];
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export async function searchLocations(city: string): Promise<Location[]> {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', city);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', 'en');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Не удалось найти город');
  }

  const data = (await response.json()) as GeocodingResponse;
  return data.results ?? [];
}
