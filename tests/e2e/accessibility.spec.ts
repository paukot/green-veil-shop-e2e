import type AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { MULTI_VARIANT_PRODUCT, PARENT_CATEGORY } from '../../test-data/catalogue';

/** The sidebar's Apply button on desktop, or the button that opens the filter dialog on small screens. */
const filtersLoaded = (page: Page) =>
  page.getByRole('button', { name: /^(apply filters|filter & sort)/i }).filter({ visible: true });

/** `ready` is something that only appears once the page has finished rendering. */
const PAGES = [
  { name: 'home page', path: '/', ready: (page: Page) => page.getByRole('region', { name: 'Featured collections' }) },
  { name: 'catalogue', path: '/products', ready: filtersLoaded },
  { name: 'category page', path: `/categories/${PARENT_CATEGORY.slug}`, ready: filtersLoaded },
  {
    name: 'product page',
    path: `/products/${MULTI_VARIANT_PRODUCT.slug}`,
    ready: (page: Page) => page.getByRole('tablist', { name: 'Product information' }),
  },
  { name: 'sign-in page', path: '/login', ready: (page: Page) => page.getByRole('button', { name: 'Sign In' }) },
  { name: 'registration page', path: '/register', ready: (page: Page) => page.getByRole('button', { name: 'Create Account' }) },
];

/** Serious and critical violations only, reduced to what is needed to find and fix them. */
async function seriousViolations(builder: AxeBuilder) {
  const { violations } = await builder.analyze();
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, nodes }) => ({ rule: id, elements: nodes.map(({ target }) => target.join(' ')) }));
}

test.describe('Accessibility', { tag: '@regression' }, () => {
  for (const { name, path, ready } of PAGES) {
    test(`${name} has no serious or critical accessibility violations`, async ({ page, makeAxeBuilder }) => {
      await page.goto(path);
      await expect(ready(page)).toBeVisible();

      expect(await seriousViolations(makeAxeBuilder())).toEqual([]);
    });
  }

  test('shopping bag with an item has no serious or critical accessibility violations', async ({
    bagItem,
    cartPage,
    makeAxeBuilder,
  }) => {
    await cartPage.goto();
    await expect(cartPage.line(bagItem.name)).toBeVisible();
    // One cheap item keeps the store offers locked, the state that once failed contrast.
    await expect(cartPage.offers.filter({ hasText: 'Locked' })).not.toHaveCount(0);

    expect(await seriousViolations(makeAxeBuilder())).toEqual([]);
  });

  test('open bag dropdown has no serious or critical accessibility violations', async ({
    bagItem,
    categoryPage,
    miniBag,
    makeAxeBuilder,
  }) => {
    await categoryPage.header.bagButton.click();
    await expect(miniBag.line(bagItem.name)).toBeVisible();
    // It fades in, and half-faded text would fail the contrast rule.
    await expect(miniBag.root).toHaveCSS('opacity', '1');

    expect(await seriousViolations(makeAxeBuilder())).toEqual([]);
  });

  test('wishlist with a product has no serious or critical accessibility violations', async ({
    categoryPage,
    wishlistPage,
    makeAxeBuilder,
  }) => {
    await categoryPage.open(PARENT_CATEGORY.slug);
    await categoryPage.card(0).saveToWishlist();
    await expect(categoryPage.card(0).favouriteButton).toHaveAttribute('aria-pressed', 'true');
    await wishlistPage.goto();
    await expect(wishlistPage.savedProducts).toHaveCount(1);

    expect(await seriousViolations(makeAxeBuilder())).toEqual([]);
  });

  test('checkout has no serious or critical accessibility violations', async ({
    page,
    bagItem,
    checkoutPage,
    makeAxeBuilder,
  }) => {
    await checkoutPage.goto();
    await expect(page, `checkout should open with ${bagItem.name} in the bag`).toHaveURL('/checkout');
    await expect(checkoutPage.stepHeading('Payment')).toBeVisible();

    expect(await seriousViolations(makeAxeBuilder())).toEqual([]);
  });
});
