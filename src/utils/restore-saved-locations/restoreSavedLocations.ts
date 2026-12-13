import type { SavedLocation } from '../../types/savedLocation';

function isSavedLocation(value: unknown): value is SavedLocation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  if (!('id' in value) || typeof value.id !== 'string') {
    return false;
  }

  if (!('name' in value) || typeof value.name !== 'string') {
    return false;
  }

  if (
    !('latitude' in value) ||
    typeof value.latitude !== 'number' ||
    !Number.isFinite(value.latitude)
  ) {
    return false;
  }

  if (
    !('status' in value) ||
    (value.status !== 'idle' &&
      value.status !== 'loading' &&
      value.status !== 'success' &&
      value.status !== 'error')
  ) {
    return false;
  }

  if ('error' in value && value.error !== undefined && typeof value.error !== 'string') {
    return false;
  }

  if (value.latitude < -90 || value.latitude > 90) {
    return false;
  }

  if (
    !('longitude' in value) ||
    typeof value.longitude !== 'number' ||
    !Number.isFinite(value.longitude) ||
    value.longitude < -180 ||
    value.longitude > 180
  ) {
    return false;
  }

  if (!('units' in value) || (value.units !== 'metric' && value.units !== 'imperial')) {
    return false;
  }

  if ('weather' in value && value.weather !== undefined) {
    const weather = value.weather;
    if (typeof weather !== 'object' || weather === null) {
      return false;
    }
    if (
      !('tempC' in weather) ||
      typeof weather.tempC !== 'number' ||
      !Number.isFinite(weather.tempC)
    ) {
      return false;
    }
    if (
      !('code' in weather) ||
      typeof weather.code !== 'number' ||
      !Number.isFinite(weather.code)
    ) {
      return false;
    }
    if (
      !('fetchedAt' in weather) ||
      typeof weather.fetchedAt !== 'number' ||
      !Number.isFinite(weather.fetchedAt)
    ) {
      return false;
    }
  }

  return true;
}

export function restoreSavedLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isSavedLocation).map((location) => {
    if (location.status === 'loading') {
      return {
        ...location,
        status: location.weather ? 'success' : 'idle',
      };
    }

    return location;
  });
}
