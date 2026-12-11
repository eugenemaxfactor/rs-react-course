import type { Units } from '../components/SearchBar';
import type { Location } from '../api/geocoding';

export interface SearchRequest {
  city: string;
  units: Units;
  location?: Location;
}
