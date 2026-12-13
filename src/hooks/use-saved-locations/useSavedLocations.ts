import { useCallback } from 'react';
import type { SavedLocation } from '../../types/savedLocation';
import { useLocalStorage } from '../use-local-storage/useLocalStorage';
import { restoreSavedLocations } from '../../utils/restore-saved-locations/restoreSavedLocations';

export function useSavedLocations() {
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
    restoreSavedLocations,
  );

  function handleAddLocation(location: SavedLocation): void {
    setSavedLocations((prev) => {
      const exist = prev.some((city) => city.id === location.id);
      if (exist) {
        return prev;
      }

      return [...prev, location];
    });
  }

  function handleRemoveLocation(id: string): void {
    setSavedLocations((prev) => {
      return prev.filter((city) => city.id !== id);
    });
  }

  function handleLocationStatus(id: string, status: SavedLocation['status']): void {
    setSavedLocations((prev) => {
      return prev.map((city) => {
        if (city.id === id) {
          return { ...city, status };
        }
        return city;
      });
    });
  }

  const handleRefreshResult = useCallback(
    (id: string, changes: Pick<SavedLocation, 'status' | 'weather' | 'error'>): void => {
      setSavedLocations((prev) =>
        prev.map((city) => {
          if (city.id === id) {
            return { ...city, ...changes };
          }

          return city;
        }),
      );
    },
    [setSavedLocations],
  );

  function handleRefreshLocation(location: SavedLocation): void {
    handleLocationStatus(location.id, 'loading');
  }

  return {
    savedLocations,
    handleAddLocation,
    handleRemoveLocation,
    handleRefreshLocation,
    handleRefreshResult,
  };
}
