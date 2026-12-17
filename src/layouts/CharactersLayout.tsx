import { Outlet } from 'react-router';
import CharactersPage from '../pages/CharactersPage';

export default function CharactersLayout() {
  return (
    <div>
      <h2>Characters</h2>

      <CharactersPage />

      <Outlet />
    </div>
  );
}
