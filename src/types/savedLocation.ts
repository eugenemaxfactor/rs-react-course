import type { Units } from '../components/search-bar/SearchBar';

export type SavedLocation = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  status: 'idle' | 'loading' | 'success' | 'error';
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  error?: string;
};
