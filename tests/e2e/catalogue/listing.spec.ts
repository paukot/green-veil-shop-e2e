import { test, expect } from '../../../fixtures';
import { DEPARTMENT_LINKS } from '../../../test-data/navigation';

test.describe('Catalogue listing', { tag: '@regression' }, () => {
  test('the page title sits beside links to the other departments', async ({ page, productsPage, categoryPage }) => {
    await productsPage.goto();
    const otherDepartments = DEPARTMENT_LINKS.filter(({ href }) => href !== '/products').map(({ name }) => name);
    await expect(productsPage.departments.getByRole('link')).toHaveText(otherDepartments);

    await productsPage.departments.getByRole('link', { name: 'Skincare', exact: true }).click();

    await expect(page).toHaveURL('/categories/skincare');
    await expect(categoryPage.heading).toHaveText('Skincare');
  });

  test('pagination moves to the next page of products', async ({ page, productsPage }) => {
    await productsPage.goto();
    const firstProductOnPageOne = await productsPage.card(0).path();

    await productsPage.nextPageLink.click();

    await expect(page).toHaveURL(/[?&]page=2/);
    await expect(productsPage.pageLink(2)).toHaveAttribute('aria-current', 'page');
    await expect(productsPage.card(0).nameLink).not.toHaveAttribute('href', firstProductOnPageOne);
  });
});
