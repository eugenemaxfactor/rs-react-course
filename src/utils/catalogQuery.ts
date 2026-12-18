import type { CatalogParams } from '../types/character';

// Собирает чистую строку query-параметров (page и непустой search) для ссылок каталога
export function buildCatalogQuery(searchParams: URLSearchParams): string {
  const { page, search } = parseCatalogParams(searchParams);

  const linkParams = new URLSearchParams();

  if (page) {
    linkParams.set('page', String(page));
  }
  if (search) {
    linkParams.set('search', search);
  }
  return linkParams.toString();
}

// Достаёт search и валидирует page из URL (если page некорректный — возвращает 1)
export function parseCatalogParams(searchParams: URLSearchParams): CatalogParams {
  const search = searchParams.get('search') ?? '';
  const pageValue = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  return { page, search };
}

// Создаёт новые URL-параметры при отправке поиска: обновляет/удаляет search и сбрасывает page на 1
export function createSearchSubmitParams(
  searchParams: URLSearchParams,
  searchValue: string,
): URLSearchParams {
  const nextParams = new URLSearchParams(searchParams);
  const nextSearch = searchValue.trim();

  if (nextSearch) {
    nextParams.set('search', nextSearch);
  } else {
    nextParams.delete('search');
  }

  nextParams.set('page', '1');
  return nextParams;
}

// Создаёт новые URL-параметры с обновлённым номером страницы, сохраняя текущий search
export function createPageChangeParams(
  searchParams: URLSearchParams,
  newPage: number,
): URLSearchParams {
  const nextParams = new URLSearchParams(searchParams);
  nextParams.set('page', String(newPage));
  return nextParams;
}
