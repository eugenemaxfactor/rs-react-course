export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharacterPage {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

export interface CharactersPageProps {
  page: number;
  search: string;
  onPageChange: (newPage: number) => void;
}

export interface CharacterListProps {
  characters: Character[];
}
