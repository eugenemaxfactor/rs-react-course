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
    setSavedLocations((prev) => prev.filter((city) => city.id !== id));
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
    handleRefreshResult(location.id, { status: 'loading' });
  }

  return {
    savedLocations,
    handleAddLocation,
    handleRemoveLocation,
    handleRefreshLocation,
    handleRefreshResult,
  };
}
