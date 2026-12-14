import { searchLocations } from './geocoding';

it('searchLocations returns locations from the geocoding response', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({
        results: [
          {
            id: 1,
            name: 'Berlin',
            latitude: 52.52,
            longitude: 13.41,
          },
        ],
      }),
  });
  vi.stubGlobal('fetch', fetchMock);

  const locations = await searchLocations('Berlin');

  expect(locations).toEqual([
    {
      id: 1,
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
    },
  ]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][0].toString()).toBe(
    'https://geocoding-api.open-meteo.com/v1/search?name=Berlin&count=5&language=en',
  );
});

it('searchLocations throws an error when the API response is not successful', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
    }),
  );

  await expect(searchLocations('Unknown city')).rejects.toThrow('Не удалось найти город');
});

it('searchLocations returns an empty list when no locations are found', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    }),
  );

  await expect(searchLocations('Unknown city')).resolves.toEqual([]);
});
