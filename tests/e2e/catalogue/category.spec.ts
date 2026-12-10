import { test, expect } from '../../../fixtures';
import { PARENT_CATEGORY, SUBCATEGORY } from '../../../test-data/catalogue';

test.describe('Category pages', { tag: '@regression' }, () => {
  test('a category leads to its subcategories and back through the breadcrumb', async ({ page, categoryPage }) => {
    const crumbs = categoryPage.breadcrumb.getByRole('listitem');
    await categoryPage.open(PARENT_CATEGORY.slug);

    await test.step('the parent category lists its subcategories', async () => {
      await expect(categoryPage.heading).toHaveText(PARENT_CATEGORY.name);
      await expect(crumbs).toHaveText(['Home', PARENT_CATEGORY.name]);
    });

    await test.step('open a subcategory', async () => {
      await categoryPage.subcategories.getByRole('link', { name: SUBCATEGORY.name, exact: true }).click();

      await expect(categoryPage.heading).toHaveText(SUBCATEGORY.name);
      await expect(crumbs).toHaveText(['Home', PARENT_CATEGORY.name, SUBCATEGORY.name]);
      await expect(categoryPage.productsRegion(SUBCATEGORY.name).getByRole('article')).not.toHaveCount(0);
    });

    await test.step('return to the parent from the breadcrumb', async () => {
      await categoryPage.breadcrumb.getByRole('link', { name: PARENT_CATEGORY.name }).click();

      await expect(page).toHaveURL(`/categories/${PARENT_CATEGORY.slug}`);
    });
  });
});
