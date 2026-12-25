import { test, expect } from '../../fixtures';
import { NO_MATCH_TERM, SEARCH_TERM } from '../../test-data/catalogue';

type SearchResults = { products: { slug: string; name: string }[]; categories: unknown[]; total_matches: number };

test.describe('Search endpoint', { tag: ['@regression', '@api'] }, () => {
  test('returns at most five products along with the full match count', async ({ request }) => {
    const response = await request.get('/products/search', { params: { q: SEARCH_TERM } });

    await expect(response).toBeOK();
    const results = (await response.json()) as SearchResults;
    expect(results.products).toHaveLength(5);
    expect(results.total_matches).toBeGreaterThan(5);
    expect(results.categories.length).toBeGreaterThan(0);
  });

  for (const { title, term } of [
    { title: 'a single letter is too short to search', term: 'l' },
    { title: 'a term nothing matches', term: NO_MATCH_TERM },
  ]) {
    test(`${title}: responds with empty results, not an error`, async ({ request }) => {
      const response = await request.get('/products/search', { params: { q: term } });

      await expect(response).toBeOK();
      expect(await response.json()).toEqual({ products: [], categories: [], total_matches: 0 });
    });
  }
});
