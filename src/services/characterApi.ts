import type { CharacterPage } from '../types/character';

export async function fetchCharacters(page: number, search: string): Promise<CharacterPage> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (search.trim()) {
    params.set('name', search.trim());
  }

  const response = await fetch(`https://rickandmortyapi.com/api/character/?${params.toString()}`);

  if (!response.ok) {
    throw new Error('Failed to fetch characters');
  }

  return response.json();
}
