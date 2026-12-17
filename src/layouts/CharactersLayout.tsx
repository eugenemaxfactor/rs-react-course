import { Outlet, useSearchParams } from 'react-router';
import { useEffect } from 'react';
import CharactersPage from '../pages/CharactersPage';

export default function CharactersLayout() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') ?? '';
  const pageValue = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;

  useEffect(() => {
    if (searchParams.get('page') === String(page)) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(page));

    setSearchParams(nextParams, { replace: true });
  }, [page, searchParams, setSearchParams]);

  return (
    <div>
      <div>
        <p>Current page: {page}</p>
        <p>Current search: {search || 'none'}</p>
      </div>

      <h2>Characters</h2>

      <CharactersPage />

      <Outlet />
    </div>
  );
}
