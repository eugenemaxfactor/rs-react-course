import { Outlet, useSearchParams } from 'react-router';
import { useEffect } from 'react';
import CharactersPage from '../pages/CharactersPage';
import { SearchSubmit } from '../components/SearchSubmit';

export default function CharactersLayout() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') ?? '';
  const pageValue = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;

  function handleSearchSubmit(searchValue: string) {
    const nextParams = new URLSearchParams(searchParams);
    const nextSearch = searchValue.trim();

    if (nextSearch) {
      nextParams.set('search', nextSearch);
    } else {
      nextParams.delete('search');
    }

    nextParams.set('page', '1');

    setSearchParams(nextParams);
  }

  function handlePageChange(newPage: number) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(newPage));
    setSearchParams(nextParams);
  }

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

      <SearchSubmit key={search} initialSearch={search} onSearch={handleSearchSubmit} />

      <CharactersPage page={page} search={search} onPageChange={handlePageChange} />

      <Outlet />
    </div>
  );
}
