import { test, expect } from '../../../fixtures';

test.describe('Catalogue listing', { tag: '@regression' }, () => {
  test('pagination moves to the next page of products', async ({ page, productsPage }) => {
    await productsPage.goto();
    const firstProductOnPageOne = await productsPage.card(0).path();

    await productsPage.nextPageLink.click();

    await expect(page).toHaveURL(/[?&]page=2/);
    await expect(productsPage.pageLink(2)).toHaveAttribute('aria-current', 'page');
    await expect(productsPage.card(0).nameLink).not.toHaveAttribute('href', firstProductOnPageOne);
  });
});
