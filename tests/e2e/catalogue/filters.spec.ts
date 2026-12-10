import { test, expect } from '../../../fixtures';
import { BRAND } from '../../../test-data/catalogue';

test.describe('Catalogue filters', { tag: '@regression' }, () => {
  test('sorting by price, low to high, orders the results', { tag: '@desktop' }, async ({ page, productsPage }) => {
    await productsPage.goto();

    await productsPage.filters.sortSelect.selectOption({ label: 'Price: low to high' });
    await productsPage.filters.apply();

    await expect(page).toHaveURL(/sort=price_asc/);
    // Retries while the old cards are still on screen.
    await expect(async () => {
      const prices = await productsPage.currentPrices();
      expect(prices.length).toBeGreaterThan(1);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }).toPass();
  });

  test('filtering by brand shows only that brand', { tag: '@desktop' }, async ({ page, productsPage }) => {
    await productsPage.goto();
    const unfilteredTotal = await productsPage.totalResults();

    await productsPage.filters.section('Brands').click();
    await productsPage.filters.option(BRAND.name).check();
    await productsPage.filters.apply();

    await expect(page).toHaveURL(new RegExp(`brands=${BRAND.slug}`));
    await expect(productsPage.filterChip(`Brand: ${BRAND.name}`)).toBeVisible();
    await expect(productsPage.productCards).not.toHaveCount(0);
    await expect(productsPage.productCards.filter({ hasNot: page.getByText(BRAND.name, { exact: true }) })).toHaveCount(0);
    expect(await productsPage.totalResults()).toBeLessThan(unfilteredTotal);
  });

  test('removing a filter chip widens the results again', async ({ page, productsPage }) => {
    await page.goto(`/products?brands=${BRAND.slug}`);
    const filteredTotal = await productsPage.totalResults();
    const chip = productsPage.filterChip(`Brand: ${BRAND.name}`);

    await chip.click();

    await expect(page).not.toHaveURL(/brands=/);
    await expect(chip).toBeHidden();
    await expect.poll(() => productsPage.totalResults()).toBeGreaterThan(filteredTotal);
  });

  test('a price range keeps every result inside it', { tag: '@desktop' }, async ({ page, productsPage }) => {
    // Playwright reports this as soon as it starts passing, so remove the line once the shop is fixed.
    test.fail(true, 'Shop bug: Apply does nothing after typing a price (TypeError: value.trim is not a function)');
    const range = { min: 10, max: 20 };
    await productsPage.goto();

    await productsPage.filters.section('Price (€)').click();
    await productsPage.filters.minPrice.fill(String(range.min));
    await productsPage.filters.maxPrice.fill(String(range.max));
    await productsPage.filters.apply();

    await expect(page).toHaveURL(/min_price=10&max_price=20/);
    await expect(productsPage.filterChip('Price: €10 – €20')).toBeVisible();
    await expect(async () => {
      const prices = await productsPage.currentPrices();
      expect(prices.length).toBeGreaterThan(0);
      expect(prices.filter((price) => price < range.min || price > range.max)).toEqual([]);
    }).toPass();
  });

  test('a filter with no matches shows an empty state that can be reset', async ({ page, productsPage }) => {
    await page.goto('/products?min_price=100000');

    await expect(productsPage.emptyHeading).toBeVisible();
    await expect(productsPage.resultCount).toHaveText('0 products');

    await productsPage.resetFiltersLink.click();

    await expect(page).toHaveURL('/products');
    await expect(productsPage.productCards).not.toHaveCount(0);
  });
});

test.describe('Catalogue filters on small screens', { tag: '@regression' }, () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('filter and sort opens as a dialog that applies the choice', async ({ page, productsPage }) => {
    await productsPage.goto();
    const dialog = productsPage.filtersDialog;

    await productsPage.filterSortButton.click();
    await dialog.sortSelect.selectOption({ label: 'Name: A to Z' });
    await dialog.apply();

    await expect(page).toHaveURL(/sort=name_asc/);
    await expect(dialog.root).toBeHidden();
  });
});
