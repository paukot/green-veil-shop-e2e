import { test, expect } from '../../../fixtures';
import { env } from '../../../utils/env';

test.describe('Customer account', { tag: '@write' }, () => {
  test('a returning customer signs in, sees their orders and signs out', async ({ page, loginPage, ordersPage }) => {
    await test.step('sign in', async () => {
      await loginPage.goto();
      await loginPage.signIn(env.demoCustomer.email, env.demoCustomer.password);
      await expect(page).toHaveURL('/');
      await expect(loginPage.header.accountButton).toBeVisible();
    });

    await test.step('see past orders', async () => {
      await ordersPage.goto();
      await expect(ordersPage.orders).not.toHaveCount(0);
    });

    await test.step('sign out', async () => {
      await ordersPage.header.accountButton.click();
      await ordersPage.header.signOutButton.click();
      await expect(ordersPage.header.signInLink).toBeVisible();
    });

    await test.step('the orders are private again', async () => {
      await ordersPage.goto();
      await expect(page).toHaveURL('/login');
    });
  });

  // A new account, because the shared demo customer may already have all three addresses.
  test('a new customer can save a delivery address and remove it', { tag: '@rate-limited' }, async ({
    page,
    shopper,
    registerPage,
    addressesPage,
  }) => {
    await registerPage.goto();
    await registerPage.register(shopper);
    await expect(page).toHaveURL('/');
    await addressesPage.goto();
    await expect(addressesPage.emptyHeading).toBeVisible();

    await test.step('save an address', async () => {
      await addressesPage.add(shopper);
      await expect(addressesPage.address(shopper.name)).toContainText(shopper.address.line1);
    });

    await test.step('remove it', async () => {
      await addressesPage.remove(shopper.name);
      await expect(addressesPage.emptyHeading).toBeVisible();
    });
  });
});
