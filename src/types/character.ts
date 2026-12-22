export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharacterDetails extends Character {
  type: string;
  gender: string;
  origin: {
    name: string;
  };
  location: {
    name: string;
  };
  episode: string[];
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

export interface CharacterDetailsCardProps {
  character: CharacterDetails;
}

export type CatalogParams = {
  search: string;
  page: number;
};

export type UseCharactersResult = {
  characters: Character[];
  isLoading: boolean;
  error: string | null;
  totalPages: number;
};

export type UseCharacterDetailsResult = {
  character: CharacterDetails | null;
  isLoading: boolean;
  error: string | null;
};
