import type { CharacterPage, CharacterDetails } from '../types/character';

export async function fetchCharacters(page: number, search: string): Promise<CharacterPage> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (search.trim()) {
    params.set('name', search.trim());
  }

  const response = await fetch(`https://rickandmortyapi.com/api/character/?${params.toString()}`);

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error('Failed to fetch characters');
  }

  return response.json();
}

export async function fetchCharacterById(id: string): Promise<CharacterDetails> {
  const response = await fetch(
    `https://rickandmortyapi.com/api/character/${encodeURIComponent(id.trim())}`,
  );

  if (response.status === 404) {
    throw new Error('Character not found');
  }

  if (!response.ok) {
    throw new Error('Failed to fetch character');
  }

  return response.json();
}
