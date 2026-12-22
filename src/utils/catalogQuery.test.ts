import {
  buildCatalogQuery,
  createPageChangeParams,
  createSearchSubmitParams,
  parseCatalogParams,
} from './catalogQuery';

describe('parseCatalogParams', () => {
  it('reads valid page and search from URLSearchParams', () => {
    const params = new URLSearchParams('page=3&search=rick');

    expect(parseCatalogParams(params)).toEqual({ page: 3, search: 'rick' });
  });

  it('falls back to page 1 when page is missing or invalid', () => {
    expect(parseCatalogParams(new URLSearchParams())).toEqual({ page: 1, search: '' });
    expect(parseCatalogParams(new URLSearchParams('page=0'))).toEqual({ page: 1, search: '' });
    expect(parseCatalogParams(new URLSearchParams('page=-2'))).toEqual({ page: 1, search: '' });
    expect(parseCatalogParams(new URLSearchParams('page=abc'))).toEqual({ page: 1, search: '' });
  });
});

describe('buildCatalogQuery', () => {
  it('builds query with only page when search is empty', () => {
    const params = new URLSearchParams('page=2');

    expect(buildCatalogQuery(params)).toBe('page=2');
  });

  it('keeps search, normalizes invalid page, and drops unknown params without mutating input', () => {
    const params = new URLSearchParams('page=bad&search=Rick Sanchez&extra=1');

    expect(buildCatalogQuery(params)).toBe('page=1&search=Rick+Sanchez');
    expect(params.get('extra')).toBe('1');
  });
});

describe('createSearchSubmitParams', () => {
  it('trims search value and resets page to 1', () => {
    const params = new URLSearchParams('page=4&search=rick');

    const nextParams = createSearchSubmitParams(params, '  morty  ');

    expect(nextParams.get('search')).toBe('morty');
    expect(nextParams.get('page')).toBe('1');
    expect(params.get('page')).toBe('4');
  });

  it('removes search param when submitted value is blank and resets page to 1', () => {
    const params = new URLSearchParams('page=3&search=rick');

    const nextParams = createSearchSubmitParams(params, '   ');

    expect(nextParams.has('search')).toBe(false);
    expect(nextParams.get('page')).toBe('1');
  });
});

describe('createPageChangeParams', () => {
  it('updates page while preserving existing search', () => {
    const params = new URLSearchParams('page=1&search=rick');

    const nextParams = createPageChangeParams(params, 5);

    expect(nextParams.get('page')).toBe('5');
    expect(nextParams.get('search')).toBe('rick');
  });

  it('does not mutate the original searchParams object', () => {
    const params = new URLSearchParams('page=1&search=rick');

    createPageChangeParams(params, 2);

    expect(params.get('page')).toBe('1');
  });
});
