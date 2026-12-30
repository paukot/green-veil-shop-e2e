import { test, expect } from '../../../fixtures';
import { formatEuro, toCents } from '../../../utils/money';

test.describe('Bag dropdown', { tag: '@regression' }, () => {
  test('a product added from a listing appears in the bag dropdown', async ({ page, bagItem, categoryPage, miniBag, cartPage }) => {
    await test.step('the card switches to a quantity control', async () => {
      await expect(categoryPage.card(0).removeFromBagButton).toBeVisible();
    });

    await test.step('open the bag from the header', async () => {
      await categoryPage.header.bagButton.click();
      await expect(miniBag.line(bagItem.name)).toBeVisible();
      await expect(miniBag.itemCount).toHaveText('1 item');
      await expect(miniBag.subtotal).toContainText(formatEuro(bagItem.price));
    });

    await test.step('go on to the full bag', async () => {
      await miniBag.viewBagLink.click();
      await expect(page).toHaveURL('/cart');
      await expect(miniBag.root).toBeHidden();
      await expect(cartPage.line(bagItem.name)).toBeVisible();
    });
  });

  test('raising the quantity in the dropdown updates its count and subtotal', async ({ bagItem, categoryPage, miniBag }) => {
    await categoryPage.header.bagButton.click();
    const line = miniBag.line(bagItem.name);

    await miniBag.increaseButton(line).click();

    await expect(miniBag.quantity(line)).toHaveText('2');
    await expect(miniBag.itemCount).toHaveText('2 items');
    await expect(miniBag.subtotal).toContainText(formatEuro(toCents(bagItem.price * 2)));
  });

  test('removing the last product leaves an empty bag with a way to the catalogue', async ({
    page,
    bagItem,
    categoryPage,
    miniBag,
  }) => {
    await categoryPage.header.bagButton.click();

    await miniBag.removeButton(miniBag.line(bagItem.name)).click();

    await expect(miniBag.emptyHeading).toBeVisible();
    await expect(categoryPage.header.bagButton).not.toContainText(/\d/);
    await miniBag.root.getByRole('link', { name: 'Start shopping' }).click();
    await expect(page).toHaveURL('/products');
  });
});

test.describe('Closing the bag dropdown', { tag: '@regression' }, () => {
  test.beforeEach(async ({ productsPage, miniBag }) => {
    await productsPage.goto();
    await productsPage.header.bagButton.click();
    await expect(miniBag.root).toBeVisible();
    await expect(productsPage.header.bagButton).toHaveAttribute('aria-expanded', 'true');
  });

  test('its header button closes it again', async ({ productsPage, miniBag }) => {
    await productsPage.header.bagButton.click();

    await expect(miniBag.root).toBeHidden();
    await expect(productsPage.header.bagButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('Escape closes it and returns keyboard focus to the header button', async ({ page, productsPage, miniBag }) => {
    await miniBag.root.getByRole('link', { name: 'Start shopping' }).focus();

    await page.keyboard.press('Escape');

    await expect(miniBag.root).toBeHidden();
    await expect(productsPage.header.bagButton).toBeFocused();
  });

  test('a click elsewhere on the page closes it', async ({ productsPage, miniBag }) => {
    // The header's empty corner: on small screens the dropdown covers the page title.
    await productsPage.header.root.click({ position: { x: 2, y: 2 } });

    await expect(miniBag.root).toBeHidden();
  });
});

test.describe('Bag dropdown on small screens', { tag: '@regression' }, () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the bag and its link to the full bag fit on the screen', async ({ bagItem, categoryPage, miniBag }) => {
    await categoryPage.header.bagButton.click();

    await expect(miniBag.line(bagItem.name)).toBeInViewport({ ratio: 1 });
    await expect(miniBag.viewBagLink).toBeInViewport({ ratio: 1 });
  });
});
