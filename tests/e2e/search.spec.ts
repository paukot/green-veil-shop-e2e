import { test, expect } from '../../fixtures';
import { NO_MATCH_TERM, SEARCH_TERM, SUBCATEGORY } from '../../test-data/catalogue';

test.describe('Search results', { tag: '@smoke' }, () => {
  test('submitting a search lists matching products', async ({ page, homePage, productsPage }) => {
    await homePage.goto();

    await homePage.header.searchFor(SEARCH_TERM);

    await expect(page).toHaveURL(new RegExp(`q=${SEARCH_TERM}`));
    await expect(page).toHaveTitle(new RegExp(`^Search: "${SEARCH_TERM}"`));
    await expect(productsPage.heading).toContainText(SEARCH_TERM);
    await expect(productsPage.filterChip(`Search: "${SEARCH_TERM}"`)).toBeVisible();
    await expect(productsPage.productCards).not.toHaveCount(0);
  });
});

test.describe('Search suggestions', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
    await homePage.header.openSearch();
  });

  test('typing a query suggests collections and products', async ({ homePage }) => {
    const { searchBox, suggestions } = homePage.header;

    await searchBox.fill(SEARCH_TERM);

    await expect(searchBox).toHaveAttribute('aria-expanded', 'true');
    await expect(
      suggestions.getByRole('group', { name: 'Collections' }).getByRole('option', { name: SUBCATEGORY.name }),
    ).toBeVisible();
    await expect(suggestions.getByRole('group', { name: 'Products' }).getByRole('option')).not.toHaveCount(0);
  });

  test('a product suggestion can be chosen with the keyboard', async ({ page, homePage, productPage }) => {
    const { searchBox, suggestions } = homePage.header;
    const collections = suggestions.getByRole('group', { name: 'Collections' }).getByRole('option');
    const firstProduct = suggestions.getByRole('group', { name: 'Products' }).getByRole('option').nth(0);

    await searchBox.fill(SEARCH_TERM);
    await expect(firstProduct).toBeVisible();
    // The option text is "name / price / category".
    const productName = (await firstProduct.innerText()).split('\n')[0].trim();

    // Collections come first in the list, so step past them to reach the first product.
    const stepsToFirstProduct = (await collections.count()) + 1;
    for (let step = 0; step < stepsToFirstProduct; step++) {
      await searchBox.press('ArrowDown');
    }
    await expect(firstProduct).toHaveAttribute('aria-selected', 'true');
    await searchBox.press('Enter');

    await expect(page).toHaveURL(/\/products\/.+/);
    await expect(productPage.heading).toHaveText(productName);
  });

  test('a query with no matches says so before and after submitting', async ({ homePage, productsPage }) => {
    const { search, searchBox } = homePage.header;

    await searchBox.fill(NO_MATCH_TERM);
    await expect(search.getByText(new RegExp(`No results for .${NO_MATCH_TERM}.`))).toBeVisible();

    await searchBox.press('Enter');
    await expect(productsPage.emptyHeading).toBeVisible();
  });
});
