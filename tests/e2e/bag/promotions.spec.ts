import { test, expect } from '../../../fixtures';
import { FREE_DELIVERY_THRESHOLD, GLOW_OFFER, WELCOME_OFFER } from '../../../test-data/promotions';
import { formatEuro, toCents } from '../../../utils/money';

test.describe('Promotions', { tag: '@regression' }, () => {
  test.beforeEach(async ({ bagItem, cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.line(bagItem.name)).toBeVisible();
  });

  test('an unknown promo code is rejected', async ({ cartPage }) => {
    await cartPage.promoInput.fill('NOPE123');
    await cartPage.applyPromoButton.click();

    await expect(cartPage.promoError).toHaveText('The promotional code is invalid or has expired.');
    await expect(cartPage.priceBreakdown).not.toContainText('Savings');
  });

  test('a store offer discounts the order and can be removed', async ({ bagItem, cartPage }) => {
    const { name, code, rate } = WELCOME_OFFER;
    // Enough to ship free even after the discount, so delivery never affects the total.
    const quantity = Math.ceil(FREE_DELIVERY_THRESHOLD / (bagItem.price * (1 - rate)));
    await cartPage.raiseQuantity(cartPage.line(bagItem.name), quantity);
    const subtotal = toCents(bagItem.price * quantity);
    // Work in whole cents so a half cent rounds the same way the shop rounds it.
    const savings = Math.round(Math.round(subtotal * 100) * rate) / 100;

    await test.step('apply the offer', async () => {
      await cartPage.offer(name).getByRole('button', { name: `Apply offer ${name}` }).click();

      await expect(cartPage.promoStatus).toContainText('applied successfully');
      await expect(cartPage.priceBreakdown).toContainText(new RegExp(`Savings\\s*${code}\\s*−${formatEuro(savings)}`));
      await expect(cartPage.estimatedTotal).toHaveText(formatEuro(toCents(subtotal - savings)));
    });

    await test.step('remove it again', async () => {
      await cartPage.summary.getByRole('button', { name: `Remove promotion ${code}` }).click();

      await expect(cartPage.priceBreakdown).not.toContainText('Savings');
      await expect(cartPage.estimatedTotal).toHaveText(formatEuro(subtotal));
    });
  });

  test('an offer below its minimum spend stays locked', async ({ bagItem, cartPage }) => {
    const offer = cartPage.offer(GLOW_OFFER.name);
    const shortfall = formatEuro(toCents(GLOW_OFFER.minimum - bagItem.price));

    await expect(offer).toContainText(`Add ${shortfall} more to unlock`);
    await expect(offer).toContainText('Locked');
    await expect(offer.getByRole('button')).toHaveCount(0);
  });
});
