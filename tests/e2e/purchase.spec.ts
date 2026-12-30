import { test, expect } from '../../fixtures';
import { STANDARD_DELIVERY_FEE } from '../../test-data/promotions';
import { formatEuro, toCents } from '../../utils/money';

// These place real orders in the demo shop, which clears them every night.

test.describe('Buying as a guest', { tag: '@write' }, () => {
  test('paying by bank transfer places the order and shows what is due', async ({
    placedOrder,
    bagItem,
    shopper,
    orderConfirmationPage,
  }) => {
    await expect(orderConfirmationPage.heading).toHaveText(`Thank you, ${shopper.name}`);
    await expect(orderConfirmationPage.orderNumber).toHaveText(placedOrder.number);
    await expect(orderConfirmationPage.paymentStatus).toHaveText('Awaiting bank transfer');
    await expect(orderConfirmationPage.totalDue).toHaveText(formatEuro(toCents(bagItem.price + STANDARD_DELIVERY_FEE)));
    await expect(orderConfirmationPage.header.bagButton, 'the bag is emptied').not.toContainText(/\d/);
  });

  test('registering afterwards moves the order into the new account', { tag: '@rate-limited' }, async ({
    page,
    placedOrder,
    shopper,
    registerPage,
    ordersPage,
  }) => {
    await registerPage.goto();
    await registerPage.register(shopper);
    await expect(page).toHaveURL('/');

    await ordersPage.goto();

    await expect(ordersPage.orders).toHaveCount(1);
    await expect(ordersPage.order(placedOrder.number)).toBeVisible();
  });

  // Stops at Stripe's door: its payment form is Stripe's to test, and changes without notice.
  test('paying by card hands over to Stripe', async ({ page, bagItem, shopper, checkoutPage }) => {
    await checkoutPage.goto();
    await expect(page, `checkout should open with ${bagItem.name} in the bag`).toHaveURL('/checkout');
    await checkoutPage.fillDetails(shopper);
    await checkoutPage.paymentOption(/^credit \/ debit card/i).check();

    await checkoutPage.continueButton.click();

    await page.waitForURL(/^https:\/\/checkout\.stripe\.com\//, { waitUntil: 'commit' });
  });
});
