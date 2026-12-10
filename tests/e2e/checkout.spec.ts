import { test, expect } from '../../fixtures';
import { EXPRESS_DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../../test-data/promotions';
import { formatEuro, toCents } from '../../utils/money';

// None of these places an order: the only submission is an empty form that fails validation.

test.describe('Starting checkout', { tag: '@smoke' }, () => {
  test('a guest can go from the bag to checkout', async ({ page, bagItem, cartPage, checkoutPage }) => {
    await cartPage.goto();
    await expect(cartPage.line(bagItem.name)).toBeVisible();

    await cartPage.checkoutButton.click();

    await expect(page).toHaveURL('/checkout');
    await expect(checkoutPage.heading).toHaveText('Checkout');
    for (const step of ['Contact', 'Shipping address', 'Delivery', 'Payment']) {
      await expect(checkoutPage.stepHeading(step)).toBeVisible();
    }
  });
});

test.describe('Checkout', { tag: '@regression' }, () => {
  test('submitting without details names every required field', async ({ page, bagItem, checkoutPage }) => {
    await checkoutPage.goto();
    await expect(page, `checkout should open with ${bagItem.name} in the bag`).toHaveURL('/checkout');

    await checkoutPage.continueButton.click();

    await expect(checkoutPage.errorSummary).toContainText('Please fix these 5 things');
    const required = [
      checkoutPage.fullName,
      checkoutPage.email,
      checkoutPage.addressLine1,
      checkoutPage.city,
      checkoutPage.postalCode,
    ];
    for (const field of required) {
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAccessibleDescription(/required/i);
    }
  });

  // Desktop only: small screens collapse the order summary that holds the total.
  test('express delivery adds its fee to the order total', { tag: '@desktop' }, async ({ bagItem, cartPage, checkoutPage }) => {
    // Above the free delivery threshold, so the total starts as the plain subtotal.
    const quantity = Math.ceil(FREE_DELIVERY_THRESHOLD / bagItem.price);
    const subtotal = toCents(bagItem.price * quantity);
    await cartPage.goto();
    await cartPage.raiseQuantity(cartPage.line(bagItem.name), quantity);
    await checkoutPage.goto();
    await expect(checkoutPage.deliveryOption('Standard Delivery')).toBeChecked();
    await expect(checkoutPage.total).toHaveText(formatEuro(subtotal));

    await checkoutPage.deliveryOption('Express Delivery').check();

    await expect(checkoutPage.total).toHaveText(formatEuro(toCents(subtotal + EXPRESS_DELIVERY_FEE)));
  });

  test('opening checkout with an empty bag sends the shopper back to the bag', async ({ page, checkoutPage, cartPage }) => {
    await checkoutPage.goto();

    await expect(page).toHaveURL('/cart');
    await expect(cartPage.emptyHeading).toBeVisible();
  });
});
