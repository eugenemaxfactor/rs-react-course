import { CharacterList } from './CharacterList';
import { render, screen } from '@testing-library/react';
import type { Character } from '../../types/character';
import { MemoryRouter } from 'react-router';

describe('CharacterList', () => {
  const characters: Character[] = [
    {
      id: 1,
      name: 'Character 1',
      status: 'Alive',
      species: 'Human',
      image: 'image1.jpg',
    },
    {
      id: 2,
      name: 'Character 2',
      status: 'Alive',
      species: 'Human',
      image: 'image2.jpg',
    },
  ];

  it('renders list of characters', () => {
    render(
      <MemoryRouter initialEntries={['/characters']}>
        <CharacterList characters={characters} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Character 1')).toBeInTheDocument();
    expect(screen.getByText('Character 2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Character 1' })).toHaveAttribute(
      'href',
      '/characters/1?page=1',
    );
    expect(screen.getByRole('link', { name: 'Character 2' })).toHaveAttribute(
      'href',
      '/characters/2?page=1',
    );
  });

  it('preserves page and search params in links', () => {
    render(
      <MemoryRouter initialEntries={['/characters?page=2&search=rick']}>
        <CharacterList characters={characters} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Character 1')).toBeInTheDocument();
    expect(screen.getByText('Character 2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Character 1' })).toHaveAttribute(
      'href',
      '/characters/1?page=2&search=rick',
    );
    expect(screen.getByRole('link', { name: 'Character 2' })).toHaveAttribute(
      'href',
      '/characters/2?page=2&search=rick',
    );
  });

  it('renders an empty list when characters array is empty', () => {
    render(
      <MemoryRouter initialEntries={['/characters']}>
        <CharacterList characters={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
