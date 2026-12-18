import { Outlet, useSearchParams } from 'react-router';
import { useEffect } from 'react';
import CharactersPage from '../pages/CharactersPage';
import { SearchSubmit } from '../components/SearchSubmit';
import {
  parseCatalogParams,
  createSearchSubmitParams,
  createPageChangeParams,
} from '../utils/catalogQuery';

export default function CharactersLayout() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Извлекает из URL текущий поиск и валидный номер страницы
  const { search, page } = parseCatalogParams(searchParams);

  function handleSearchSubmit(searchValue: string) {
    // Готовит обновлённые параметры URL (новый search + сброс page на 1) и записывает их в адресную строку
    const nextParams = createSearchSubmitParams(searchParams, searchValue);
    setSearchParams(nextParams);
  }

  function handlePageChange(newPage: number) {
    const nextParams = createPageChangeParams(searchParams, newPage);
    setSearchParams(nextParams);
  }

  useEffect(() => {
    if (searchParams.get('page') === String(page)) return;

    const nextParams = createPageChangeParams(searchParams, page);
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
