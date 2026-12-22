import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { fetchCharacterById } from '../../services/characterApi';
import type { CharacterDetails } from '../../types/character';
import CharacterDetailsPage from './CharacterDetailsPage';

vi.mock('../../services/characterApi', () => ({
  fetchCharacterById: vi.fn(),
}));

const fetchCharacterByIdMock = vi.mocked(fetchCharacterById);

const mockCharacter: CharacterDetails = {
  id: 1,
  name: 'Character 1',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth' },
  location: { name: 'Earth' },
  image: 'https://rickandmortyapi.com/api/character/1.jpg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
};

function renderCharacterDetailsPage(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/characters/:id" element={<CharacterDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('CharacterDetailsPage', () => {
  it('renders character details after loading', async () => {
    fetchCharacterByIdMock.mockResolvedValueOnce(mockCharacter);

    renderCharacterDetailsPage('/characters/1?page=2&search=rick');

    expect(screen.getByText('Loading character...')).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Character 1' })).toBeInTheDocument();
    expect(screen.queryByText('Loading character...')).not.toBeInTheDocument();
    expect(fetchCharacterByIdMock).toHaveBeenCalledWith('1');
    expect(screen.getByRole('link', { name: /back/iu })).toHaveAttribute(
      'href',
      '/characters?page=2&search=rick',
    );
  });
});
