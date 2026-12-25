import { test, expect } from '../../../fixtures';
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_FEE } from '../../../test-data/promotions';
import { formatEuro, toCents } from '../../../utils/money';

test.describe('Shopping bag', { tag: '@regression' }, () => {
  test('changing the quantity updates the line total and subtotal', async ({ bagItem, cartPage }) => {
    await cartPage.goto();
    const line = cartPage.line(bagItem.name);

    await cartPage.raiseQuantity(line, 2);

    const doubled = formatEuro(toCents(bagItem.price * 2));
    await expect(line).toContainText(`Line total ${doubled}`);
    await expect(cartPage.priceBreakdown).toContainText(new RegExp(`Subtotal\\s*${doubled}`));
    await expect(cartPage.header.bagButton).toContainText('2 items');
  });

  test('the estimated total includes standard delivery', async ({ bagItem, cartPage }) => {
    await cartPage.goto();

    await expect(cartPage.priceBreakdown).toContainText(new RegExp(`Delivery\\s*${formatEuro(STANDARD_DELIVERY_FEE)}`));
    await expect(cartPage.estimatedTotal).toHaveText(formatEuro(toCents(bagItem.price + STANDARD_DELIVERY_FEE)));
  });

  test('removing the only item empties the bag', async ({ bagItem, cartPage }) => {
    await cartPage.goto();

    await cartPage.removeButton(cartPage.line(bagItem.name)).click();

    await expect(cartPage.emptyHeading).toBeVisible();
    await expect(cartPage.header.bagButton).not.toContainText(/\d/);
  });

  test('an item saved for later moves out of the bag into the saved list', async ({ bagItem, cartPage }) => {
    await cartPage.goto();

    await cartPage.saveForLaterButton(cartPage.line(bagItem.name)).click();

    await expect(cartPage.lines).toHaveCount(0);
    await expect(cartPage.savedItems.filter({ hasText: bagItem.name })).toBeVisible();
  });

  test('the bag survives a page reload', async ({ page, bagItem, cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.line(bagItem.name)).toBeVisible();

    await page.reload();

    await expect(cartPage.line(bagItem.name)).toBeVisible();
  });

  test('the free delivery message counts down to the threshold', async ({ bagItem, cartPage }) => {
    await cartPage.goto();
    const remaining = formatEuro(toCents(FREE_DELIVERY_THRESHOLD - bagItem.price));
    await expect(cartPage.freeDeliveryMessage).toHaveText(`Add ${remaining} for free delivery`);

    await cartPage.raiseQuantity(cartPage.line(bagItem.name), Math.ceil(FREE_DELIVERY_THRESHOLD / bagItem.price));

    await expect(cartPage.freeDeliveryMessage).toHaveText('Free delivery unlocked');
    await expect(cartPage.priceBreakdown).toContainText(/Delivery\s*Free/);
  });
});
