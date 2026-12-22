import { fetchCharacters, fetchCharacterById } from './characterApi';
import type { CharacterDetails, CharacterPage } from '../types/character';

const fetchMock = vi.fn();

const mockPage: CharacterPage = {
  info: { count: 1, pages: 2, next: null, prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    },
  ],
};

const mockDetails: CharacterDetails = {
  ...mockPage.results[0],
  type: '',
  gender: 'Male',
  origin: { name: 'Earth' },
  location: { name: 'Citadel of Ricks' },
  episode: ['https://rickandmortyapi.com/api/episode/1'],
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe('fetchCharacters', () => {
  it('requests trimmed search query and returns parsed JSON on 200', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockPage),
    });

    const result = await fetchCharacters(2, '  rick  ');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/?page=2&name=rick',
    );
    expect(result).toEqual(mockPage);
  });

  it('returns an empty CharacterPage on 404', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });

    const result = await fetchCharacters(1, 'unknown');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/?page=1&name=unknown',
    );
    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('throws an error when response is not ok and not 404', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });

    await expect(fetchCharacters(1, '')).rejects.toThrow('Failed to fetch characters');
  });
});

describe('fetchCharacterById', () => {
  it('fetches character by ID and returns parsed JSON on 200', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockDetails),
    });

    const result = await fetchCharacterById(' 1 ');

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1');
    expect(result).toEqual(mockDetails);
  });

  it('throws Character not found on 404', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });

    await expect(fetchCharacterById('999')).rejects.toThrow('Character not found');
    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/999');
  });

  it('throws on network or server errors', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });

    await expect(fetchCharacterById('1')).rejects.toThrow('Failed to fetch character');
  });
});
