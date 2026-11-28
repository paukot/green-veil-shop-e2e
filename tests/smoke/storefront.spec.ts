import { test, expect } from '../../fixtures';

test.describe('Storefront smoke checks', { tag: '@smoke' }, () => {
  test('homepage loads with the brand header', async ({ page, homePage }) => {
    await homePage.goto();

    await expect(page).toHaveTitle(/green veil/i);
    await expect(homePage.homeLink).toBeVisible();
  });

  // Desktop only: the primary nav is CSS-hidden on narrow viewports.
  test('homepage displays the primary navigation', { tag: '@desktop' }, async ({ homePage }) => {
    await homePage.goto();

    // Named: the site has several navigation landmarks (Primary, Footer, Breadcrumb).
    await expect(homePage.primaryNav).toBeVisible();
  });

  test('user can open a product page from the catalogue', async ({ page, productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productCards.first()).toBeVisible();

    const productName = await productsPage.openFirstProduct();

    await expect(page).toHaveURL(/\/products\/.+/);
    await expect(page.getByRole('heading', { name: productName, exact: true })).toBeVisible();
  });
});
