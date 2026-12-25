import { test, expect } from '../../../fixtures';

test.describe('Bag drawer', { tag: '@regression' }, () => {
  test('a product added from a listing appears in the bag drawer', async ({ page, bagItem, categoryPage, bagDrawer, cartPage }) => {
    await test.step('the card switches to a quantity control', async () => {
      await expect(categoryPage.card(0).removeFromBagButton).toBeVisible();
    });

    await test.step('open and close the drawer from the header', async () => {
      await categoryPage.header.bagButton.click();
      await expect(bagDrawer.line(bagItem.name)).toBeVisible();
      await expect(bagDrawer.itemCount).toHaveText('1 item');
      await bagDrawer.closeButton.click();
      await expect(bagDrawer.dialog).toBeHidden();
    });

    await test.step('go on to the full bag', async () => {
      await categoryPage.header.bagButton.click();
      await bagDrawer.viewBagLink.click();
      await expect(page).toHaveURL('/cart');
      await expect(cartPage.line(bagItem.name)).toBeVisible();
    });
  });
});
