import { test, expect } from '../../fixtures';
import type { CategoryPage } from '../../pages/category.page';
import { SUBCATEGORY } from '../../test-data/catalogue';

/** Taps the heart on the first product of a category and returns that product's path. */
async function saveFirstProduct(categoryPage: CategoryPage): Promise<string> {
  await categoryPage.open(SUBCATEGORY.slug);
  const card = categoryPage.card(0);
  const path = await card.path();
  await card.saveToWishlist();
  await expect(card.favouriteButton).toHaveAttribute('aria-pressed', 'true');
  return path;
}

test.describe('Wishlist', { tag: '@regression' }, () => {
  test('an empty wishlist invites the shopper to discover products', async ({ page, wishlistPage }) => {
    await wishlistPage.goto();
    await expect(wishlistPage.emptyHeading).toBeVisible();

    await wishlistPage.discoverLink.click();

    await expect(page).toHaveURL('/products');
  });

  // Desktop only: the header's wishlist link is hidden on small screens.
  test(
    'a product saved from a listing is still in the wishlist after a reload',
    { tag: '@desktop' },
    async ({ page, categoryPage, wishlistPage }) => {
      const savedPath = await saveFirstProduct(categoryPage);
      await expect(categoryPage.header.wishlistLink).toContainText('1 saved');

      await wishlistPage.goto();
      await page.reload();

      await expect(wishlistPage.savedProducts).toHaveCount(1);
      await expect(wishlistPage.card(0).nameLink).toHaveAttribute('href', savedPath);
    },
  );

  // Desktop only, for the header link. No reload and no waiting: this used to open an empty wishlist.
  test('a product shows up when the wishlist is opened straight after saving it', { tag: '@desktop' }, async ({
    categoryPage,
    wishlistPage,
  }) => {
    const savedPath = await saveFirstProduct(categoryPage);

    await categoryPage.header.wishlistLink.click();

    await expect(wishlistPage.savedProducts).toHaveCount(1);
    await expect(wishlistPage.card(0).nameLink).toHaveAttribute('href', savedPath);
  });

  test('removing the only saved product leaves the wishlist empty', async ({ categoryPage, wishlistPage }) => {
    await saveFirstProduct(categoryPage);
    await wishlistPage.goto();

    await wishlistPage.card(0).favouriteButton.click();

    await expect(wishlistPage.emptyHeading).toBeVisible();
  });
});
