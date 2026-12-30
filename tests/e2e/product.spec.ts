import { test, expect } from '../../fixtures';
import { MULTI_VARIANT_PRODUCT } from '../../test-data/catalogue';
import { FREE_DELIVERY_THRESHOLD } from '../../test-data/promotions';

const { slug, brand, otherShade } = MULTI_VARIANT_PRODUCT;

test.describe('Product page', { tag: '@regression' }, () => {
  test.beforeEach(async ({ productPage }) => {
    await productPage.open(slug);
  });

  test('shows the breadcrumb, price, availability and delivery terms', async ({ page, productPage }) => {
    const name = (await productPage.heading.textContent())?.trim() ?? '';

    await expect(page).toHaveTitle(`${name} · Green Veil`);
    await expect(productPage.breadcrumb.getByRole('listitem').last()).toHaveText(name);
    await expect(productPage.price).toContainText(/€\d+\.\d{2}/);
    await expect(productPage.availability).toHaveText('In stock');
    await expect(productPage.keyFacts.filter({ hasText: `Free over €${FREE_DELIVERY_THRESHOLD}` })).toBeVisible();
  });

  test('the specifications link to everything from the same brand', async ({ productPage }) => {
    await productPage.tab('Specifications').click();

    await expect(
      productPage.tabPanel('Specifications').getByRole('link', { name: brand.name, exact: true }),
    ).toHaveAttribute('href', `/products?brands=${brand.slug}`);
  });

  test('choosing another shade selects it and updates the price', async ({ productPage }) => {
    const defaultShade = productPage.option('Shade').nth(0);
    const chosenShade = productPage.option('Shade', otherShade);
    await expect(defaultShade).toBeChecked();
    const defaultPrice = (await productPage.price.textContent()) ?? '';

    await chosenShade.click();

    await expect(chosenShade).toBeChecked();
    await expect(defaultShade).not.toBeChecked();
    await expect(productPage.price).not.toHaveText(defaultPrice);
  });

  test('quantity starts at one, cannot go lower and can be raised', async ({ productPage }) => {
    await expect(productPage.quantity).toHaveText('1');
    await expect(productPage.decreaseQuantity).toBeDisabled();

    await productPage.increaseQuantity.click();

    await expect(productPage.quantity).toHaveText('2');
    await expect(productPage.decreaseQuantity).toBeEnabled();
  });

  test('information tabs switch the visible panel', async ({ productPage }) => {
    await expect(productPage.tab('Description')).toHaveAttribute('aria-selected', 'true');

    await productPage.tab('Ingredients').click();

    await expect(productPage.tab('Ingredients')).toHaveAttribute('aria-selected', 'true');
    await expect(
      productPage.tabPanel('Ingredients').getByRole('heading', { name: 'Full ingredient list (INCI)' }),
    ).toBeVisible();
    await expect(productPage.tabPanel('Description')).toBeHidden();
  });

  test('a thumbnail can be selected and the image enlarged', async ({ page, productPage }) => {
    const secondThumbnail = productPage.thumbnails.nth(1);
    const { lightbox } = productPage;

    await test.step('select the second image', async () => {
      await secondThumbnail.click();
      await expect(secondThumbnail).toHaveAttribute('aria-pressed', 'true');
    });

    await test.step('open the enlarged viewer', async () => {
      await productPage.enlargeButton.click();
      await expect(lightbox.getByRole('button', { name: 'Previous image' })).toBeVisible();
      await expect(lightbox.getByRole('button', { name: 'Next image' })).toBeVisible();
    });

    await test.step('close it with Escape', async () => {
      await page.keyboard.press('Escape');
      await expect(lightbox).toBeHidden();
    });
  });

  test('guests are invited to sign in before reviewing', async ({ productPage }) => {
    await expect(productPage.reviews).toContainText(/sign in to review it/i);
    await expect(productPage.reviews.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });
});

test.describe('Buying from the product page', { tag: '@smoke' }, () => {
  test('adding a chosen shade and quantity opens the bag with that line', async ({ productPage, miniBag }) => {
    await productPage.open(slug);
    const name = (await productPage.heading.textContent())?.trim() ?? '';

    await productPage.option('Shade', otherShade).click();
    await productPage.increaseQuantity.click();
    await expect(productPage.quantity).toHaveText('2');
    await productPage.addToBagButton.click();

    const line = miniBag.line(name);
    await expect(line).toContainText(otherShade);
    await expect(miniBag.quantity(line)).toHaveText('2');
    await expect(productPage.header.bagButton).toContainText('2 items');
  });
});
