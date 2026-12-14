import type { Units } from '../components/search-bar/SearchBar';
import type { Location } from '../api/geocoding/geocoding';

export interface SearchRequest {
  city: string;
  units: Units;
  location?: Location;
}
